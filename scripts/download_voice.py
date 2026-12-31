#!/usr/bin/env python3
"""Download a Piper voice model into ./voices.

Examples:
    .venv/bin/python scripts/download_voice.py                 # en_GB-cori-high
    .venv/bin/python scripts/download_voice.py --voice en_US-lessac-high
    .venv/bin/python scripts/download_voice.py --list en_
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_VOICE = "en_GB-cori-high"


def load_downloader():
    try:
        from piper_tts.download_voices import download_voice, get_voices  # piper-tts >= 1.9
    except ImportError:  # pragma: no cover - older releases
        from piper.download_voices import download_voice, get_voices
    return download_voice, get_voices


def main() -> int:
    parser = argparse.ArgumentParser(description="Download a Piper voice into the project's voices/ folder.")
    parser.add_argument("--voice", default=DEFAULT_VOICE, help=f"Voice name to download (default: {DEFAULT_VOICE})")
    parser.add_argument("--list", metavar="FILTER", help="List downloadable voices whose name contains FILTER, then exit")
    parser.add_argument("--force", action="store_true", help="Re-download even if the files already exist")
    parser.add_argument("--out", default=str(BASE_DIR / "voices"), help="Destination folder (default: ./voices)")
    args = parser.parse_args()

    try:
        download_voice, get_voices = load_downloader()
    except ImportError:
        print("piper-tts is not installed. Run: .venv/bin/pip install -r requirements.txt", file=sys.stderr)
        return 1

    try:
        if args.list is not None:
            voices = get_voices()
            needle = args.list.lower()
            matches = sorted(name for name in voices if needle in name.lower())
            if not matches:
                print(f"No voices match {args.list!r}.")
                return 1
            for name in matches:
                info = voices[name]
                quality = info.get("quality", "?")
                print(f"{name:<42} {quality}")
            return 0

        out_dir = Path(args.out).expanduser().resolve()
        out_dir.mkdir(parents=True, exist_ok=True)
        print(f"Downloading Piper voice '{args.voice}' into {out_dir} …")
        final_name = download_voice(args.voice, out_dir, force_redownload=args.force)
    except Exception as exc:  # network / bad voice name
        print(f"Download failed: {exc}", file=sys.stderr)
        print("Check your internet connection and the voice name (try --list en_GB).", file=sys.stderr)
        return 1

    model_path = out_dir / f"{final_name}.onnx"
    print(f"Done: {model_path}")
    print(f"Config: {out_dir / f'{final_name}.onnx.json'}")
    if final_name != args.voice:
        print(f"Note: '{args.voice}' is now called '{final_name}'.")
    print("\nAloud discovers voices/*.onnx automatically. If .env sets PIPER_MODEL, point it at this file or remove that line.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())