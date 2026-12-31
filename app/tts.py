"""Piper TTS integration with lazy model loading and an on-disk WAV cache."""

from __future__ import annotations

import hashlib
import io
import logging
import os
import threading
import time
import wave
from pathlib import Path

from .config import settings

log = logging.getLogger("aloud.tts")

LOCALE_NAMES = {
    "en_GB": "UK English",
    "en_US": "US English",
    "en_AU": "Australian English",
    "en_CA": "Canadian English",
    "de_DE": "German",
    "fr_FR": "French",
    "es_ES": "Spanish",
    "it_IT": "Italian",
    "nl_NL": "Dutch",
    "pt_BR": "Brazilian Portuguese",
    "ru_RU": "Russian",
    "pl_PL": "Polish",
    "uk_UA": "Ukrainian",
    "zh_CN": "Chinese (Mandarin)",
}


class TTSError(RuntimeError):
    """Raised when speech cannot be produced. The message is safe to show to users."""


def describe_voice(stem: str) -> tuple[str, str | None, str | None]:
    """Turn 'en_GB-cori-high' into ('Cori · UK English', 'high', 'en_GB')."""
    parts = stem.split("-")
    locale = parts[0] if parts else ""
    name = parts[1].title() if len(parts) > 1 else stem
    quality = parts[2] if len(parts) > 2 else None
    locale_name = LOCALE_NAMES.get(locale)
    label = f"{name} · {locale_name}" if locale_name else name
    return label, quality, locale


class TTSService:
    def __init__(self, model_path: Path | None, cache_dir: Path, max_cache_files: int = 600) -> None:
        self.model_path = model_path
        self.cache_dir = cache_dir
        self.max_cache_files = max_cache_files
        self._voice = None
        self._load_error: str | None = None
        self._lock = threading.Lock()
        self._sample_rate: int | None = None
        self._model_fingerprint = "none"
        if model_path is not None and model_path.is_file():
            stat = model_path.stat()
            self._model_fingerprint = f"{model_path.name}:{stat.st_size}:{stat.st_mtime_ns}"

    # ----- status ---------------------------------------------------------

    @property
    def config_path(self) -> Path | None:
        if self.model_path is None:
            return None
        return Path(str(self.model_path) + ".json")

    @property
    def voice_id(self) -> str | None:
        return self.model_path.stem if self.model_path is not None else None

    def _model_problem(self) -> str | None:
        if self.model_path is None:
            return (
                "No Piper voice model is configured. Set PIPER_MODEL in .env, put an .onnx voice in "
                "voices/, or run: .venv/bin/python scripts/download_voice.py"
            )
        if not self.model_path.is_file():
            return f"Piper voice model not found at {self.model_path}"
        if self.config_path is None or not self.config_path.is_file():
            return f"Piper voice config not found at {self.config_path}"
        return None

    def cache_file_count(self) -> int:
        try:
            return sum(1 for _ in self.cache_dir.glob("*.wav"))
        except OSError:
            return 0

    def status(self) -> dict:
        problem = self._model_problem() or self._load_error
        stem = self.voice_id
        label = describe_voice(stem)[0] if stem else None
        return {
            "engine": "Piper TTS",
            "available": self._model_problem() is None and self._load_error is None,
            "loaded": self._voice is not None,
            "voice": stem,
            "voice_label": label,
            "model": self.model_path.name if self.model_path is not None else None,
            "sample_rate": self._sample_rate,
            "cache_files": self.cache_file_count(),
            "error": problem,
        }

    def voices(self) -> dict:
        stem = self.voice_id
        voices: list[dict] = []
        if stem:
            label, quality, _locale = describe_voice(stem)
            voices.append(
                {
                    "id": stem,
                    "name": label,
                    "quality": quality,
                    "model": self.model_path.name if self.model_path is not None else "",
                    "sample_rate": self._sample_rate or self._read_sample_rate(),
                    "default": True,
                    "available": self._model_problem() is None,
                }
            )
        return {"voices": voices, "default": stem, "engine": "Piper TTS"}

    def _read_sample_rate(self) -> int | None:
        """Best-effort sample rate before the model is loaded."""
        config = self.config_path
        if config is None or not config.is_file():
            return None
        try:
            import json

            return int(json.loads(config.read_text(encoding="utf-8"))["audio"]["sample_rate"])
        except Exception:
            return None

    # ----- voice loading --------------------------------------------------

    def _load_voice(self):
        if self._voice is not None:
            return self._voice
        problem = self._model_problem()
        if problem is not None:
            self._load_error = problem
            raise TTSError(problem)
        try:
            try:
                from piper_tts import PiperVoice  # piper-tts >= 1.9
            except ImportError:  # pragma: no cover - older piper-tts releases
                from piper import PiperVoice
        except ImportError as exc:
            self._load_error = "piper-tts is not installed. Run: .venv/bin/pip install -r requirements.txt"
            raise TTSError(self._load_error) from exc
        try:
            self._load_error = None
            voice = PiperVoice.load(
                str(self.model_path),
                config_path=str(self.config_path) if self.config_path and self.config_path.is_file() else None,
            )
            self._sample_rate = int(voice.config.sample_rate)
            self._voice = voice
            log.info("Loaded Piper voice %s (%s Hz)", self.voice_id, self._sample_rate)
            return voice
        except Exception as exc:
            log.exception("Failed to load Piper voice")
            self._load_error = f"Could not load the Piper voice model: {exc}"
            raise TTSError(self._load_error) from exc

    def warmup(self) -> None:
        """Load the model ahead of the first click, without blocking startup."""
        if self._voice is not None:
            return
        try:
            with self._lock:
                self._load_voice()
        except TTSError:
            log.warning("Piper voice is not ready: %s", self._load_error)
        except Exception:  # pragma: no cover - defensive
            log.exception("Unexpected error while warming up Piper")

    # ----- synthesis ------------------------------------------------------

    def cache_key(self, text: str, speed: float) -> str:
        raw = f"{self._model_fingerprint}|{speed:.2f}|{text}"
        return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:32]

    def synthesize(self, text: str, speed: float = 1.0) -> tuple[bytes, dict]:
        """Return (wav_bytes, metadata). Repeated text hits the disk cache."""
        clean = " ".join(str(text).split())
        if not clean:
            raise TTSError("There is no text to read aloud.")
        speed = round(max(0.5, min(2.0, float(speed))), 2)
        key = self.cache_key(clean, speed)
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        path = self.cache_dir / f"{key}.wav"

        cached = self._read_cache(path)
        if cached is not None:
            return cached, self._meta(key, clean, speed, hit=True)

        with self._lock:
            # Another request may have generated the same clip while we waited.
            cached = self._read_cache(path)
            if cached is not None:
                return cached, self._meta(key, clean, speed, hit=True)

            voice = self._load_voice()
            try:
                try:
                    from piper_tts import SynthesisConfig
                except ImportError:  # pragma: no cover
                    from piper import SynthesisConfig
                syn_config = SynthesisConfig(length_scale=1.0 / speed)
                buffer = io.BytesIO()
                with wave.open(buffer, "wb") as wav_file:
                    voice.synthesize_wav(clean, wav_file, syn_config=syn_config)
                data = buffer.getvalue()
            except TTSError:
                raise
            except Exception as exc:
                log.exception("Piper synthesis failed")
                raise TTSError(f"Piper could not generate speech: {exc}") from exc

            if len(data) <= 44:
                raise TTSError("Piper returned empty audio for that text.")
            tmp_path = path.with_suffix(".wav.tmp")
            tmp_path.write_bytes(data)
            os.replace(tmp_path, path)
            self._prune_cache()
            return data, self._meta(key, clean, speed, hit=False)

    @staticmethod
    def _read_cache(path: Path) -> bytes | None:
        try:
            if path.is_file() and path.stat().st_size > 44:
                return path.read_bytes()
        except OSError:
            return None
        return None

    def _meta(self, key: str, text: str, speed: float, hit: bool) -> dict:
        rate = self._sample_rate or self._read_sample_rate() or 22050
        path = self.cache_dir / f"{key}.wav"
        try:
            size = path.stat().st_size
        except OSError:
            size = 0
        duration = max(0.0, (size - 44) / float(rate * 2)) if size > 44 else 0.0
        label = describe_voice(self.voice_id)[0] if self.voice_id else None
        return {
            "cache_key": key,
            "cache_hit": hit,
            "duration_seconds": round(duration, 2),
            "sample_rate": rate,
            "speed": speed,
            "voice": self.voice_id,
            "voice_label": label,
            "characters": len(text),
        }

    def _prune_cache(self) -> None:
        try:
            files: list[tuple[float, Path]] = []
            for path in self.cache_dir.glob("*.wav"):
                try:
                    files.append((path.stat().st_mtime, path))
                except OSError:
                    continue
            if len(files) <= self.max_cache_files:
                return
            files.sort(key=lambda item: item[0])
            for _mtime, path in files[: len(files) - self.max_cache_files]:
                try:
                    path.unlink()
                except OSError:
                    pass
        except OSError:  # pragma: no cover - cache pruning is best-effort
            pass


tts_service = TTSService(
    model_path=settings.piper_model,
    cache_dir=settings.cache_dir,
    max_cache_files=settings.tts_max_cache_files,
)