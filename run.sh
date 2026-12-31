#!/usr/bin/env bash
# Start Aloud. First run creates .venv and installs requirements.txt.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"

PYTHON_BIN="${PYTHON:-python3}"

if [ ! -x ".venv/bin/python" ]; then
  echo "→ Creating virtual environment in .venv"
  "$PYTHON_BIN" -m venv .venv
  .venv/bin/pip install --quiet --upgrade pip
  echo "→ Installing Python dependencies (FastAPI, Uvicorn, Piper TTS)"
  .venv/bin/pip install --quiet -r requirements.txt
fi

HOST="${HOST:-127.0.0.1}"
PORT="${PORT:-8888}"

echo "→ Aloud is starting at http://${HOST}:${PORT}"
echo "  API docs: http://${HOST}:${PORT}/docs"
exec .venv/bin/uvicorn app.main:app --host "$HOST" --port "$PORT" "$@"