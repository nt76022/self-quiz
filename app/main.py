"""Aloud — FastAPI application: quiz API, Piper TTS endpoint, and static web app."""

from __future__ import annotations

import logging
import threading
from contextlib import asynccontextmanager
from typing import Literal

from fastapi import FastAPI, HTTPException, Query, Response, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from . import __version__, seed, service
from .config import settings
from .db import connect, db, init_schema
from .schemas import (
    AnswerIn,
    AnswerResultOut,
    ApiIndexOut,
    AttemptDetailOut,
    AttemptStartedOut,
    AttemptSummaryOut,
    HealthOut,
    QuizIn,
    QuizOut,
    QuizSummaryOut,
    QuizWithAnswersOut,
    StatsOut,
    TTSRequest,
    TTSStatusOut,
    VoicesOut,
)
from .tts import TTSError, tts_service

log = logging.getLogger("aloud")


def init_database() -> None:
    settings.data_dir.mkdir(parents=True, exist_ok=True)
    settings.cache_dir.mkdir(parents=True, exist_ok=True)
    conn = connect()
    try:
        init_schema(conn)
        if settings.seed:
            seed.seed_if_needed(conn)
        conn.commit()
    finally:
        conn.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_database()
    if settings.preload_tts:
        # Warm the ONNX voice on a daemon thread so startup stays instant.
        threading.Thread(target=tts_service.warmup, name="piper-warmup", daemon=True).start()
    yield


DESCRIPTION = """
**Aloud** is a self-quiz app where every question and every answer can be read aloud.

This is the JSON + audio API behind the app:

* Build, edit, and delete quizzes (`/api/quizzes`).
* Run an attempt, submit answers one at a time, and get instant scoring with explanations (`/api/attempts`).
* Turn any text into speech with Piper TTS — local, private, and cached (`/api/tts`).
* Read progress and attempt history (`/api/stats`, `/api/attempts`).

Interactive docs live at `/docs` (Swagger UI) and `/redoc`. The API is unauthenticated by default because it is designed to run locally.
"""

TAGS_METADATA = [
    {"name": "Quizzes", "description": "Create and manage quizzes. Answers are hidden from the play endpoint unless `answers=true`."},
    {"name": "Attempts", "description": "Start a quiz run, submit answers, and review results. Attempts snapshot answers so history survives edits and deletions."},
    {"name": "Speech", "description": "Piper text-to-speech. Synthesized WAV files are cached on disk by text, speed, and voice."},
    {"name": "Progress", "description": "Aggregated progress and recent activity."},
    {"name": "System", "description": "Health, API index, and voice information."},
]

app = FastAPI(
    title="Aloud Quiz API",
    version=__version__,
    description=DESCRIPTION,
    openapi_tags=TAGS_METADATA,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Aloud-Cache", "X-Aloud-Voice", "X-Aloud-Duration", "X-Aloud-Cache-Key"],
)


# --------------------------------------------------------------------------
# System
# --------------------------------------------------------------------------


@app.get("/api", response_model=ApiIndexOut, tags=["System"], summary="API index")
def api_index() -> dict:
    return {
        "name": "Aloud Quiz API",
        "version": __version__,
        "description": "Self-quizzes with a Piper voice: quiz CRUD, scored attempts, progress, and local text-to-speech.",
        "docs": "/docs",
        "openapi": "/openapi.json",
        "endpoints": {
            "quizzes": "/api/quizzes",
            "attempts": "/api/attempts",
            "stats": "/api/stats",
            "tts": "/api/tts",
            "voices": "/api/tts/voices",
            "health": "/api/health",
        },
    }


@app.get("/api/health", response_model=HealthOut, tags=["System"], summary="Health check")
def health() -> dict:
    with db() as conn:
        counts = conn.execute(
            "SELECT (SELECT COUNT(*) FROM quizzes) AS quizzes, (SELECT COUNT(*) FROM questions) AS questions"
        ).fetchone()
    return {
        "status": "ok",
        "version": __version__,
        "quizzes": int(counts["quizzes"]),
        "questions": int(counts["questions"]),
        "tts": tts_service.status(),
    }


@app.get("/health", include_in_schema=False)
def health_alias() -> dict:
    """Alias for /api/health, handy for uptime checks and reverse proxies."""
    return health()


# --------------------------------------------------------------------------
# Quizzes
# --------------------------------------------------------------------------


@app.get("/api/quizzes", response_model=list[QuizSummaryOut], tags=["Quizzes"], summary="List quizzes")
def list_quizzes(
    category: str | None = Query(default=None, description="Filter by category, case-insensitive."),
    difficulty: Literal["easy", "medium", "hard"] | None = Query(default=None),
    q: str | None = Query(default=None, max_length=80, description="Search title, description, and category."),
) -> list[dict]:
    with db() as conn:
        quizzes = service.list_quizzes(conn)
    if category:
        wanted = category.strip().casefold()
        quizzes = [quiz for quiz in quizzes if quiz["category"].casefold() == wanted]
    if difficulty:
        quizzes = [quiz for quiz in quizzes if quiz["difficulty"] == difficulty]
    if q:
        needle = q.strip().casefold()
        quizzes = [
            quiz
            for quiz in quizzes
            if needle in quiz["title"].casefold()
            or needle in quiz["description"].casefold()
            or needle in quiz["category"].casefold()
        ]
    return quizzes


@app.post(
    "/api/quizzes",
    response_model=QuizWithAnswersOut,
    status_code=status.HTTP_201_CREATED,
    tags=["Quizzes"],
    summary="Create a quiz",
)
def create_quiz(payload: QuizIn) -> dict:
    with db() as conn:
        return service.create_quiz(conn, payload.model_dump())


@app.get(
    "/api/quizzes/{quiz_id}",
    response_model=QuizWithAnswersOut | QuizOut,
    tags=["Quizzes"],
    summary="Get one quiz",
    description="By default the response is safe for playing: correct answers and explanations are omitted. "
    "Pass `answers=true` for the editable version (used by the builder).",
)
def get_quiz(
    quiz_id: str,
    answers: bool = Query(default=False, description="Include correct_option_id and explanation."),
) -> dict:
    with db() as conn:
        return service.get_quiz(conn, quiz_id, include_answers=answers)


@app.put(
    "/api/quizzes/{quiz_id}",
    response_model=QuizWithAnswersOut,
    tags=["Quizzes"],
    summary="Replace a quiz",
)
def update_quiz(quiz_id: str, payload: QuizIn) -> dict:
    with db() as conn:
        return service.update_quiz(conn, quiz_id, payload.model_dump())


@app.delete(
    "/api/quizzes/{quiz_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    tags=["Quizzes"],
    summary="Delete a quiz",
    description="Deletes the quiz and any unfinished attempts. Completed attempts remain in history as snapshots.",
)
def delete_quiz(quiz_id: str) -> Response:
    with db() as conn:
        service.delete_quiz(conn, quiz_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# --------------------------------------------------------------------------
# Attempts
# --------------------------------------------------------------------------


@app.post(
    "/api/quizzes/{quiz_id}/attempts",
    response_model=AttemptStartedOut,
    status_code=status.HTTP_201_CREATED,
    tags=["Attempts"],
    summary="Start a quiz attempt",
)
def start_attempt(quiz_id: str) -> dict:
    with db() as conn:
        return service.start_attempt(conn, quiz_id)


@app.post(
    "/api/attempts/{attempt_id}/answers",
    response_model=AnswerResultOut,
    status_code=status.HTTP_201_CREATED,
    tags=["Attempts"],
    summary="Submit one answer",
    description="Answers are locked once submitted. The response reveals the correct answer, explanation, "
    "and running score. The attempt completes automatically when its final question is answered.",
)
def submit_answer(attempt_id: str, payload: AnswerIn) -> dict:
    with db() as conn:
        return service.submit_answer(conn, attempt_id, payload.question_id, payload.selected_option_id)


@app.post(
    "/api/attempts/{attempt_id}/complete",
    response_model=AttemptDetailOut,
    tags=["Attempts"],
    summary="Complete an attempt",
    description="Finalizes the attempt once every question has been answered. Calling it on an already "
    "completed attempt simply returns the result, so it is safe to retry.",
)
def complete_attempt(attempt_id: str) -> dict:
    with db() as conn:
        return service.complete_attempt(conn, attempt_id)


@app.get(
    "/api/attempts/{attempt_id}",
    response_model=AttemptDetailOut,
    tags=["Attempts"],
    summary="Get an attempt (result and review)",
)
def get_attempt(attempt_id: str) -> dict:
    with db() as conn:
        return service.get_attempt(conn, attempt_id)


@app.get(
    "/api/attempts",
    response_model=list[AttemptSummaryOut],
    tags=["Attempts"],
    summary="List completed attempts",
)
def list_attempts(
    limit: int = Query(default=20, ge=1, le=100),
    quiz_id: str | None = Query(default=None, description="Only attempts of this quiz."),
) -> list[dict]:
    with db() as conn:
        return service.list_attempts(conn, limit=limit, quiz_id=quiz_id)


# --------------------------------------------------------------------------
# Progress
# --------------------------------------------------------------------------


@app.get("/api/stats", response_model=StatsOut, tags=["Progress"], summary="Progress overview")
def stats() -> dict:
    with db() as conn:
        return service.get_stats(conn)


# --------------------------------------------------------------------------
# Speech (Piper TTS)
# --------------------------------------------------------------------------


@app.get("/api/tts/voices", response_model=VoicesOut, tags=["Speech"], summary="Available Piper voices")
def voices() -> dict:
    return tts_service.voices()


@app.get("/api/tts/status", response_model=TTSStatusOut, tags=["Speech"], summary="Piper status")
def tts_status() -> dict:
    return tts_service.status()


@app.post(
    "/api/tts",
    response_class=Response,
    tags=["Speech"],
    summary="Read text aloud with Piper",
    description="Returns a `audio/wav` file. Identical text + speed is served from the on-disk cache "
    "(check the `X-Aloud-Cache` response header: `hit` or `miss`).",
    responses={
        200: {"content": {"audio/wav": {}}, "description": "WAV audio generated by Piper"},
        503: {"description": "The Piper voice model is unavailable or synthesis failed"},
    },
)
def synthesize(payload: TTSRequest) -> Response:
    try:
        audio, meta = tts_service.synthesize(payload.text, payload.speed)
    except TTSError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    headers = {
        "Cache-Control": "private, max-age=3600",
        "Content-Disposition": f'inline; filename="aloud-{meta["cache_key"]}.wav"',
        "X-Aloud-Cache": "hit" if meta["cache_hit"] else "miss",
        "X-Aloud-Cache-Key": meta["cache_key"],
        "X-Aloud-Duration": f"{meta['duration_seconds']:.2f}",
    }
    if meta.get("voice"):
        headers["X-Aloud-Voice"] = str(meta["voice"])
    return Response(content=audio, media_type="audio/wav", headers=headers)


# --------------------------------------------------------------------------
# Static web app
# --------------------------------------------------------------------------

if settings.static_dir.is_dir():
    app.mount("/static", StaticFiles(directory=str(settings.static_dir)), name="static")


@app.get("/favicon.ico", include_in_schema=False)
def favicon() -> Response:
    icon = settings.static_dir / "favicon.svg"
    if icon.is_file():
        return FileResponse(icon, media_type="image/svg+xml")
    raise HTTPException(status_code=404)


@app.get("/", include_in_schema=False)
def index() -> Response:
    page = settings.static_dir / "index.html"
    if not page.is_file():
        raise HTTPException(status_code=500, detail="Frontend files are missing (app/static/index.html)")
    return FileResponse(page, media_type="text/html; charset=utf-8", headers={"Cache-Control": "no-cache"})