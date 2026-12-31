"""Application settings, read from the environment (and an optional .env file)."""

from __future__ import annotations

import logging
import os
from dataclasses import dataclass
from pathlib import Path

try:  # python-dotenv is in requirements.txt, but keep the app usable without it.
    from dotenv import load_dotenv
except ImportError:  # pragma: no cover - trivial fallback
    load_dotenv = None

BASE_DIR = Path(__file__).resolve().parent.parent
if load_dotenv is not None:
    load_dotenv(BASE_DIR / ".env")

log = logging.getLogger("aloud")


def _as_bool(value: str | None, default: bool) -> bool:
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


def _onnx_models(directory: Path) -> list[Path]:
    if not directory.is_dir():
        return []
    return sorted(p for p in directory.glob("*.onnx") if p.is_file())


def _resolve_piper_model(raw: str | None) -> Path | None:
    """Find the Piper voice model.

    Priority: PIPER_MODEL -> the project's voices/ folder -> known local folders.
    The last stop is a convenience for this machine (models downloaded earlier
    by the voice-assistant project).
    """
    if raw:
        candidate = Path(raw).expanduser()
        if candidate.is_dir():
            models = _onnx_models(candidate)
            if models:
                return models[0]
            log.warning("PIPER_MODEL points to a folder with no .onnx voice: %s", candidate)
        elif candidate.is_file() and candidate.suffix == ".onnx":
            return candidate
        else:
            log.warning("PIPER_MODEL does not point to a .onnx file: %s", candidate)

    for directory in (BASE_DIR / "voices", BASE_DIR / "models"):
        models = _onnx_models(directory)
        if models:
            return models[0]

    home = Path.home()
    known_files = [
        home / "voice-assistant" / "en_GB-cori-high.onnx",
        home / ".local" / "share" / "piper" / "en_GB-cori-high.onnx",
    ]
    for candidate in known_files:
        if candidate.is_file():
            return candidate
    for directory in (
        home / "voice-assistant",
        home / ".local" / "share" / "piper",
        home / ".local" / "share" / "piper-voices",
    ):
        models = _onnx_models(directory)
        if models:
            return models[0]
    return None


@dataclass(frozen=True)
class Settings:
    base_dir: Path
    data_dir: Path
    db_path: Path
    cache_dir: Path
    static_dir: Path
    piper_model: Path | None
    preload_tts: bool
    tts_max_cache_files: int
    cors_origins: list[str]
    seed: bool

    @classmethod
    def from_env(cls) -> "Settings":
        data_dir = Path(os.getenv("ALOUD_DATA_DIR", str(BASE_DIR / "data"))).expanduser()
        db_path = Path(os.getenv("ALOUD_DB_PATH", str(data_dir / "quiz.db"))).expanduser()
        cache_dir = Path(os.getenv("ALOUD_CACHE_DIR", str(data_dir / "audio_cache"))).expanduser()
        origins = [o.strip() for o in os.getenv("ALOUD_CORS_ORIGINS", "*").split(",") if o.strip()]
        return cls(
            base_dir=BASE_DIR,
            data_dir=data_dir,
            db_path=db_path,
            cache_dir=cache_dir,
            static_dir=BASE_DIR / "app" / "static",
            piper_model=_resolve_piper_model(os.getenv("PIPER_MODEL")),
            preload_tts=_as_bool(os.getenv("ALOUD_PRELOAD_TTS"), True),
            tts_max_cache_files=max(10, int(os.getenv("ALOUD_TTS_CACHE_FILES", "600"))),
            cors_origins=origins or ["*"],
            seed=_as_bool(os.getenv("ALOUD_SEED"), True),
        )


settings = Settings.from_env()