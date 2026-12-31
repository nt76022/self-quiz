# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# Aloud — self-quiz app with local Piper TTS
#
# Build:  docker build -t aloud-quiz .
# Run:    docker run --rm -p 8888:8888 -v aloud-data:/app/data aloud-quiz
#
# The Piper voice is downloaded into the image at build time so the running
# container is self-contained and needs no internet access or host files.
# Pick another voice with:  --build-arg PIPER_VOICE=en_US-lessac-high
# ---------------------------------------------------------------------------

FROM python:3.12-slim-bookworm

ARG PIPER_VOICE=en_GB-cori-high
ARG APP_UID=1000
ARG APP_GID=1000

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    ALOUD_DATA_DIR=/app/data \
    ALOUD_PRELOAD_TTS=1 \
    ALOUD_SEED=1 \
    PORT=8888

LABEL org.opencontainers.image.title="Aloud Quiz" \
      org.opencontainers.image.description="Self-quiz web app where every question and answer is read aloud by Piper TTS." \
      org.opencontainers.image.version="1.0.0"

WORKDIR /app

# ca-certificates is needed to download the voice during the build.
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Run as an unprivileged user (UID/GID 1000 also plays nicely with host bind mounts).
RUN groupadd --gid "${APP_GID}" aloud \
    && useradd --uid "${APP_UID}" --gid aloud --home-dir /app --no-create-home --shell /usr/sbin/nologin aloud

# 1) Python dependencies (cached layer; changes only when requirements.txt changes)
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# 2) Piper voice model + config (~115 MB for cori-high), baked into the image
COPY scripts/download_voice.py ./scripts/download_voice.py
RUN python scripts/download_voice.py --voice "${PIPER_VOICE}" --out /app/voices

# 3) Application code and static front-end
COPY app ./app

# Data directory: SQLite database + cached WAV clips (mount a volume here).
RUN mkdir -p /app/data/audio_cache \
    && chown -R aloud:aloud /app

USER aloud

EXPOSE 8888
VOLUME ["/app/data"]

HEALTHCHECK --interval=30s --timeout=6s --start-period=20s --retries=3 \
    CMD python -c "import sys, urllib.request; sys.exit(0 if urllib.request.urlopen('http://127.0.0.1:8888/health', timeout=4).status == 200 else 1)"

STOPSIGNAL SIGTERM

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8888"]