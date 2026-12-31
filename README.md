# Aloud — the self-quiz that speaks

A self-quiz web app where **every question and every answer has a Piper TTS play button**. Pick a quiz, listen to the question, hear any answer before you commit, answer, get an instant explanation you can replay, then review the whole run with audio. Build your own quizzes and track your progress — all in Python, all on your own machine.

![Aloud home page](docs/screenshot-home.png)

Built with **FastAPI**, **SQLite**, vanilla JavaScript, and **Piper** — a fast, local neural text-to-speech engine. No accounts, no cloud TTS, no API keys.

---

## Features

- **Piper audio everywhere it helps** — the question, every answer option, the explanation after answering, and every question, option, and explanation in the results review. Click a button to play; click again to pause. Text is synthesized server-side by Piper and cached on disk and in the browser.
- **A real quiz flow** — timed attempts, one question at a time, instant right/wrong feedback, explanations, running score, progress bar, and a results screen with an animated score ring.
- **Six starter quizzes** — 30 questions across Science, Geography, Technology, History, Arts, and Logic, ready to play or edit.
- **Quiz builder** — create and edit quizzes in a polished modal: 1–20 questions, 2–6 answers each, mark the correct answer, add explanations, reorder or remove questions, and pick a category and difficulty. Client and server validation included.
- **Progress dashboard** — completed attempts, average score, accuracy, questions answered, and a recent-attempts list. Every attempt can be reopened for review.
- **History that survives edits** — attempts snapshot the questions, options, and explanations as they were at the time. Editing or deleting a quiz never rewrites (or loses) a completed attempt.
- **REST API + interactive docs** — Swagger UI at `/docs`, ReDoc at `/redoc`, and an OpenAPI schema at `/openapi.json`.
- **Local-first** — fonts, CSS, JS, SQLite database, Piper model, and cached WAV files all stay on this machine. No internet is needed at runtime.
- **Responsive and keyboard-friendly** — works from phone to desktop, with `1–9` to pick an answer, `S` to hear the question, `Enter` for the next question, and focus-trapped dialogs.
- **Thoughtful failure states** — if the Piper model is missing, the app still runs and the header pill shows “Voice offline”; play buttons return a helpful error instead of crashing.

| Playing a quiz | Results and audio review |
| --- | --- |
| ![Quiz player](docs/screenshot-player.png) | ![Results](docs/screenshot-results.png) |

---

## Quick start

> Prefer containers? Jump to [Run with Docker or Podman](#run-with-docker-or-podman) — the app is also running in a container on port 8888 right now.

**Requirements for local Python:** Python **3.11+**, a Piper voice model (`.onnx` + matching `.onnx.json`), and internet access only for the initial dependency install. Tested on Python 3.14.

```bash
cd /home/casey/aloud-quiz
./run.sh
```

Then open **http://127.0.0.1:8888**. API docs: **http://127.0.0.1:8888/docs**.

`run.sh` creates `.venv` and installs `requirements.txt` if needed, then starts Uvicorn on `127.0.0.1:8888` (override with `HOST=0.0.0.0 PORT=9000 ./run.sh` or pass Uvicorn flags such as `./run.sh --reload`).

### Manual setup (fresh checkout)

```bash
cd /home/casey/aloud-quiz
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

# Get a Piper voice into ./voices/ (about 115 MB for cori-high):
.venv/bin/python scripts/download_voice.py
# Other voices: .venv/bin/python scripts/download_voice.py --list en_US
#               .venv/bin/python scripts/download_voice.py --voice en_US-lessac-high

cp .env.example .env        # optional
.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8888
```

**Voice discovery order** (first match wins):

1. `PIPER_MODEL` — a path to an `.onnx` file or a folder containing voices. The matching `.onnx.json` must sit next to it.
2. `./voices/*.onnx`, then `./models/*.onnx`.
3. Local folders this project knows about: `~/voice-assistant/en_GB-cori-high.onnx`, other models in `~/voice-assistant/`, and `~/.local/share/piper*`.

The `.env` in this folder already points `PIPER_MODEL` at the Cori model installed on this machine (`/home/casey/voice-assistant/en_GB-cori-high.onnx`), so audio works immediately. The built-in voice is **Cori · UK English** (`en_GB-cori-high`, 22.05 kHz).

If no voice is found, everything except read-aloud still works; the header pill reads “Voice offline” and `/api/tts` returns `503` with instructions.

---

## Run with Docker or Podman

The image is fully self-contained: Python 3.12, FastAPI, Uvicorn, Piper TTS, the `en_GB-cori-high` voice, the app, and the locally bundled fonts. The only thing stored outside the container is a named volume for `/app/data` (SQLite database + cached WAV clips), so quizzes, progress, and cached audio survive restarts and upgrades. **No internet access is needed at runtime** — the voice is downloaded once during the image build.

### Docker Compose (recommended)

```bash
cd /home/casey/aloud-quiz
docker compose up -d --build        # Podman users: podman-compose up -d --build
```

Open **http://127.0.0.1:8888**; API docs at **http://127.0.0.1:8888/docs**.

```bash
docker compose ps
docker compose logs -f aloud
docker compose restart aloud
docker compose down                 # stop + remove container, KEEP quizzes/progress/audio cache
docker compose down -v              # also delete the data volume (fresh starter quizzes next start)
```

- This machine runs the container with rootless **Podman** (`podman-compose up -d --build`), since the Docker daemon is inactive; the app is served from that container on port 8888. `docker compose` works identically wherever Docker is available.
- Host port override: `ALOUD_PORT=9000 docker compose up -d` → http://127.0.0.1:9000. The container always listens on 8888 internally. Both the container default and local `./run.sh` use 8888, so pick one at a time or override the host port when running both.
- Different voice at build time: `PIPER_VOICE=en_US-lessac-high docker compose up -d --build --force-recreate` (or put `PIPER_VOICE=...` in `.env` for Compose variable substitution).
- Podman note: `podman build` defaults to OCI image format, which ignores the Dockerfile `HEALTHCHECK`. `docker-compose.yml` defines the same healthcheck itself, so Compose containers are still checked. For a standalone Podman image use `podman build --format docker -t aloud-quiz .`.

### Docker CLI (no Compose)

```bash
docker build -t aloud-quiz .
docker run -d --name aloud-quiz \
  -p 8888:8888 \
  -v aloud-quiz-data:/app/data \
  --restart unless-stopped \
  aloud-quiz

docker ps --filter name=aloud-quiz
docker logs -f aloud-quiz
docker inspect --format '{{.State.Health.Status}}' aloud-quiz
docker rm -f aloud-quiz
```

Podman equivalents:

```bash
podman build --format docker -t aloud-quiz .
podman run -d --name aloud-quiz -p 8888:8888 -v aloud-quiz-data:/app/data --restart unless-stopped aloud-quiz
podman healthcheck run aloud-quiz
```

- **Voices:** `docker build --build-arg PIPER_VOICE=en_US-lessac-high -t aloud-quiz .` (any name accepted by `scripts/download_voice.py --list`). Rebuild and recreate the container after changing the voice.
- **Reset everything:** `docker rm -f aloud-quiz && docker volume rm aloud-quiz-data`, then start again. Seeding restores the six starter quizzes.
- **Host bind mount instead of a named volume:** `-v "$PWD/data:/app/data"`. The container runs as UID/GID **1000** (`aloud`), so ensure the host folder is writable by UID 1000 (`chown -R 1000:1000 data`) or rebuild with `--build-arg APP_UID=$(id -u) --build-arg APP_GID=$(id -g)`.
- **Why `.env` is excluded:** `.dockerignore` keeps the host `.env` out of the build context because its `PIPER_MODEL=/home/casey/...` path does not exist inside the image; the baked-in voice in `/app/voices/` is auto-discovered. Compose still reads `.env` on the host for `${PIPER_VOICE}` and `${ALOUD_PORT}` substitution.
- **Image facts:** about 608 MB, base `python:3.12-slim-bookworm`, runs as non-root user `aloud`, listens on `0.0.0.0:8888`, one Uvicorn worker (one Piper ONNX session + SQLite), `HEALTHCHECK` against `GET /health`, data in the `/app/data` volume (`quiz.db` + `audio_cache/`).
- **Build needs network once:** pip dependencies and `scripts/download_voice.py` are fetched during `docker build`; after that the container works fully offline.

---

## Using the app

1. **Library** — filter by category, search, browse cards with personal bests, or create/edit/delete quizzes. Each card shows question count and your best score.
2. **Play** — click **Start**. Every question card has a coral **Hear question** button; every answer option has its own speaker button. Clicking a speaker never selects an answer. Select an option to lock it in and see whether you were right, the correct answer, an explanation, and a **Hear why** button. TTS buttons stay active after an answer is locked.
3. **Results** — scored on a 0–100% scale with an animated ring, headline, correct count, time taken, and best score for that quiz. The **Review** section lists every question, every option (correct one highlighted green, a wrong pick in coral), and the explanation — each with its own Piper play button. **Try again** starts a fresh attempt; **Back to library** returns home.
4. **Progress** — four stats plus recent attempts. Click an attempt to reopen its results and audio review, even if the quiz was later edited or deleted.
5. **Build a quiz** — header **+ New quiz** (or “Build your own” in the hero). Add a title, category (choose an existing one or type a new one), difficulty, and optional description. Each question has a prompt, 2–6 answers with a radio button marking the correct one, and an optional explanation. Reorder/remove questions with the icon buttons. **Publish quiz** saves it to the library immediately. Editing an existing quiz keeps old attempts untouched.

**Player shortcuts:** `1`–`9` choose an answer, `S` plays/pauses the question, `Enter` moves to the next question once answered (when focus is not on a button), and `Esc` closes an open dialog or dismisses a pending close prompt. Leaving an unfinished attempt asks for confirmation; reloading/closing the tab while an attempt is in progress triggers the browser’s leave warning.

---

## API reference

Base URL: `http://127.0.0.1:8888`. All endpoints are JSON except `/api/tts` (WAV audio) and the static front-end. CORS is open by default (configurable). There is no authentication because the app is designed to run locally; put it behind a reverse proxy or restrict `ALOUD_CORS_ORIGINS` before exposing it to a network.

Interactive documentation: [`/docs`](http://127.0.0.1:8888/docs) (Swagger UI) and [`/redoc`](http://127.0.0.1:8888/redoc).

### Quizzes

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/quizzes` | List quiz summaries. Query: `category`, `difficulty` (`easy`/`medium`/`hard`), `q` (search), e.g. `/api/quizzes?category=Science&difficulty=easy`. |
| `POST` | `/api/quizzes` | Create a quiz. Returns `201` with the full quiz including correct answers. |
| `GET` | `/api/quizzes/{quiz_id}` | Get a quiz for playing; correct answers and explanations are hidden. Add `?answers=true` to include `correct_option_id` and `explanation` (used by the builder). |
| `PUT` | `/api/quizzes/{quiz_id}` | Replace all quiz fields and questions. Past attempts keep their snapshots. |
| `DELETE` | `/api/quizzes/{quiz_id}` | Delete a quiz and its unfinished attempts. Completed attempts remain in history. Returns `204`. |

**Create/update body**

```json
{
  "title": "Space Basics",
  "description": "A short cosmic warm-up.",
  "category": "Science",
  "difficulty": "easy",
  "questions": [
    {
      "prompt": "Which planet is known as the Red Planet?",
      "options": ["Venus", "Mars", "Jupiter", "Mercury"],
      "correct_index": 1,
      "explanation": "Iron oxide dust gives Mars its rusty colour."
    }
  ]
}
```

Validation: title 3–80 chars, category 2–24, description ≤200, difficulty in `easy|medium|hard`, 1–20 questions, prompt 3–320, 2–6 unique options of 1–140 chars each, `correct_index` within the options, explanation ≤400. Invalid payloads return `422`.

### Attempts & progress

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/quizzes/{quiz_id}/attempts` | Start an attempt. Returns `201` with `id`, `quiz_id`, `quiz_title`, `total_questions`, `started_at`. |
| `POST` | `/api/attempts/{attempt_id}/answers` | Submit one answer: `{"question_id": "...", "selected_option_id": "..."}`. Returns correctness, the correct option, explanation, running counts, and `completed`. Answers are locked once submitted. The attempt auto-completes when the final question is answered. |
| `POST` | `/api/attempts/{attempt_id}/complete` | Finalize an attempt once every question is answered; idempotent on already-completed attempts. Returns the full result and review. Returns `409` if questions remain. |
| `GET` | `/api/attempts/{attempt_id}` | Full attempt detail: summary plus snapshot `answers[]` with prompt, options, selected/correct option, correctness, explanation, and timestamps. |
| `GET` | `/api/attempts` | Completed attempts, newest first. Query: `limit` (1–100, default 20), `quiz_id`. |
| `GET` | `/api/stats` | Progress overview: `quiz_count`, `question_count`, `completed_attempts`, `total_answered`, `total_correct`, `correct_percent`, `average_score`, `best_score`, `total_study_seconds`, and the five most recent attempts. |

**Answer response (example fields)**

```json
{
  "question_id": "qn_…",
  "selected_option_id": "op_…",
  "correct_option_id": "op_…",
  "is_correct": true,
  "explanation": "The heart is a muscular pump …",
  "answered_count": 1,
  "correct_count": 1,
  "total_questions": 5,
  "completed": false,
  "attempt": null
}
```

Scores are `round(correct / total * 100, 1)`. Attempt summary fields include `quiz_id` (becomes `null` if the quiz is deleted), `quiz_title`, `quiz_category`, `quiz_difficulty` (snapshotted), `quiz_exists`, and `quiz_best_score`. Common errors: `400` selected option not in question, `404` quiz/question/attempt not found, `409` already answered / already complete / not all questions answered.

### Piper text-to-speech

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/tts` | Body `{"text": "…", "speed": 1.0}` → `200 audio/wav`. Text 1–600 chars; speed `0.5–2.0` (maps to Piper `length_scale = 1 / speed`). Identical text + speed + voice is served from disk cache. Headers: `X-Aloud-Cache: hit\|miss`, `X-Aloud-Cache-Key`, `X-Aloud-Duration`, `X-Aloud-Voice`. Returns `503` if the voice is missing or synthesis fails. |
| `GET` | `/api/tts/voices` | Available voice(s), default voice id, sample rate, and engine name. |
| `GET` | `/api/tts/status` | Whether the Piper model is available/loaded, model filename, sample rate, cache file count, and any error. |

```bash
curl -sS -X POST http://127.0.0.1:8888/api/tts \
  -H 'Content-Type: application/json' \
  -d '{"text":"Which planet is known as the Red Planet?","speed":1.0}' \
  -o question.wav -D -
```

The first synthesis loads the ONNX model (roughly a second on CPU) and writes `data/audio_cache/<key>.wav`; repeats are essentially instant. The server starts warming the voice on a background thread at startup. The cache keeps the newest `ALOUD_TTS_CACHE_FILES` clips (600 by default) and prunes older ones. Audio is 16-bit mono PCM WAV.

### System

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api` | API index with version, docs links, and endpoint map. |
| `GET` | `/api/health` | `{"status":"ok", "version", "quizzes", "questions", "tts": {…}}`. Also available at `/health` for uptime checks. |

### End-to-end curl example

```bash
BASE=http://127.0.0.1:8888

# 1. Start an attempt for the Logic quiz
ATTEMPT=$(curl -sS -X POST "$BASE/api/quizzes/mind-benders/attempts" | python3 -c 'import sys,json; print(json.load(sys.stdin)["id"])')

# 2. See the questions without answers, or add ?answers=true to get the answer key
curl -sS "$BASE/api/quizzes/mind-benders" | python3 -m json.tool | head -40

# 3. Submit an answer (use real question and option ids from step 2)
curl -sS -X POST "$BASE/api/attempts/$ATTEMPT/answers" -H 'Content-Type: application/json' \
  -d '{"question_id":"qn_…","selected_option_id":"op_…"}'

# 4. Complete / review
curl -sS -X POST "$BASE/api/attempts/$ATTEMPT/complete" | python3 -m json.tool
```

---

## Configuration

Settings come from environment variables or `.env` (see `.env.example`). Environment variables win over `.env`.

| Variable | Default | Purpose |
| --- | --- | --- |
| `PIPER_MODEL` | auto-discovered | Path to a Piper `.onnx` voice file or a folder containing voices. Its `.onnx.json` config must be beside it. |
| `ALOUD_PRELOAD_TTS` | `1` | Load the Piper model on a background thread at startup (`1`) or lazily on first play click (`0`). |
| `ALOUD_DATA_DIR` | `./data` | Folder for the SQLite database and audio cache. |
| `ALOUD_DB_PATH` | `<data>/quiz.db` | Override just the SQLite file path. |
| `ALOUD_CACHE_DIR` | `<data>/audio_cache` | Override just the WAV cache folder. |
| `ALOUD_CORS_ORIGINS` | `*` | Comma-separated allowed browser origins for the API. |
| `ALOUD_TTS_CACHE_FILES` | `600` | Maximum cached WAV clips on disk (minimum 10); oldest are pruned first. |
| `ALOUD_SEED` | `1` | Seed the six starter quizzes the first time the database is created (`0` starts empty). Seeding never runs twice, even if you delete every quiz. |
| `PIPER_VOICE` | `en_GB-cori-high` | Docker/Compose build-time option (`ARG`). Voice downloaded into the image by `scripts/download_voice.py`. |
| `APP_UID`, `APP_GID` | `1000` | Docker/Compose build-time options (`ARG`). UID/GID of the unprivileged `aloud` user in the image. |
| `ALOUD_PORT` | `8888` | Compose-only host port mapping (`${ALOUD_PORT}:8888`); the container itself always listens on 8888. |

To reset everything locally — starter quizzes, progress history, and the audio cache — stop the server, run `rm -rf data`, and restart. The starter quizzes are restored on the next startup. In Docker/Compose, run `docker compose down -v` (or remove the `aloud-quiz-data` volume) instead; see [Run with Docker or Podman](#run-with-docker-or-podman).

To switch local voices, download one into `voices/` and update (or remove) `PIPER_MODEL` in `.env`; then restart. The cache key includes the model fingerprint, so clips from different voices never collide. In Docker, rebuild with `--build-arg PIPER_VOICE=<voice>`.

---

## Project layout

```text
aloud-quiz/
├── app/
│   ├── main.py          FastAPI routes, lifespan, static serving, OpenAPI metadata
│   ├── service.py       SQLite operations: quizzes, attempts, snapshots, stats
│   ├── tts.py           Piper wrapper: lazy model loading, WAV synthesis, disk cache
│   ├── schemas.py       Pydantic request/response models (also power /docs)
│   ├── seed.py          30 starter questions across six quizzes
│   ├── db.py            SQLite schema and connection helpers
│   ├── config.py        Environment/.env settings and voice auto-discovery
│   └── static/
│       ├── index.html   App shell
│       ├── styles.css   Design system + responsive layouts + animations
│       ├── app.js       All front-end logic (vanilla JS, no build step)
│       ├── fonts.css    Locally bundled Fraunces / DM Sans / DM Mono
│       ├── fonts/       WOFF2 files (no runtime Google Fonts requests)
│       └── favicon.svg
├── scripts/
│   └── download_voice.py  Download any Piper voice into voices/
├── tests/
│   └── test_api.py      12 unittest test cases (API, scoring, snapshots, TTS cache, validation)
├── docs/                README screenshots
├── data/                Created at runtime: quiz.db + audio_cache/ (gitignored)
├── Dockerfile           Self-contained image: Python 3.12 + deps + Piper voice + app
├── docker-compose.yml   One-service Compose stack with named data volume + healthcheck
├── .dockerignore        Keeps .venv, .env, data, docs, tests, and local voices out of the image
├── requirements.txt
├── requirements-dev.txt  Adds httpx for the test client
├── .env.example
├── run.sh
└── README.md
```

Design notes:

- **Container:** `python:3.12-slim-bookworm` base; dependencies and the Piper voice are fetched at build time and baked in; the app runs as non-root UID/GID 1000; `/app/data` is declared as a volume for SQLite + WAV cache; `GET /health` drives the Docker/Compose healthcheck. Local `.env`, `.venv`, tests, docs, and host voice models are excluded from the build context.
- **Backend:** synchronous FastAPI endpoints run in the threadpool; each request opens a short-lived SQLite connection in a transaction (`PRAGMA foreign_keys = ON`, WAL mode). Piper synthesis is serialized behind a lock (one ONNX session), while cache reads are lock-free and atomic writes prevent partial files. Synthesis failures become clean `503` JSON responses.
- **Snapshots:** questions/options are copied when a quiz is created or replaced; each submitted answer copies the prompt, all options, explanation, selected/correct text, and question position into `attempt_answers`. Completed attempts are therefore fully self-contained.
- **Frontend:** one static `app.js` with a small state object, string-template rendering (everything user-controlled is escaped), event delegation, and a single reusable `<audio>` element for Piper playback. Fetched WAV blobs are cached as object URLs per text, so replaying the same clip skips the network too.
- **Design:** warm paper + ink navy + lime highlighter + coral playback accent, Fraunces display serif with DM Sans/DM Mono, generous cards, focus-visible outlines, `prefers-reduced-motion` support, and stacked mobile layouts.

---

## Tests

```bash
.venv/bin/pip install -r requirements-dev.txt   # only needed for httpx (test client)
.venv/bin/python -m unittest discover -s tests -v
```

The suite creates an isolated temporary database and audio cache, then exercises:

- seeded data, filters/search, OpenAPI and static assets;
- hiding/revealing answers, quiz creation, validation failures, replace/delete behavior;
- attempt flow, locked answers, auto-completion, score rounding, idempotent completion, error codes;
- snapshot preservation across quiz edits/deletion and cleanup of unfinished attempts;
- stats consistency and attempt listing;
- real Piper synthesis (WAV format/header checks) plus cache hits, speed-keyed clips, validation, and the missing-model error path;
- cache pruning, voice naming, and seed-once behavior (`12` test methods, with subtests for validation cases and invalid TTS payloads).

If no Piper voice is configured on the test machine, the real synthesis test skips itself; all other tests still run.

---

## Notes & limitations

- **Single-user by design.** There are no accounts, roles, or per-user progress. Quizzes and history live in one local SQLite database. Anyone who can reach the server can edit or delete quizzes and call `/api/tts`; don’t expose it to an untrusted network without a proxy/auth layer.
- **English starter content.** Piper voices are language-specific; the UI copy is English. Custom quizzes can contain any text Piper’s voice can pronounce.
- **Audio cache is keyed by model fingerprint, speed, and text.** Changing `.env`/model files, speed, or text produces a different clip. The cache is pruned by count, not age.
- **Attempts in progress are not resumed after a page reload.** A reload prompts first, and an abandoned run is not counted in stats. (It stays in the database until the quiz is deleted or data is reset; it is never shown in history.) Completed attempts are saved immediately.
- **Deleting a quiz** removes its unfinished attempts and keeps completed attempts as history snapshots. If you re-create a different quiz, it gets a new id and is unrelated to the old history.
- **TTS bounds:** text is limited to 600 characters per request; quiz prompts/options/explanations are validated to fit comfortably under that.
- **Container data lives in the `aloud-quiz-data` volume.** Rebuilding or replacing the image keeps quizzes, progress, and cached WAV files; deleting the volume resets everything. The Piper voice is baked into the image at build time, so switching voices means rebuilding (no runtime voice download).
- **Screenshots** in `docs/` were captured from this build; your library/progress will differ as you add quizzes and attempts.

---

Built with [FastAPI](https://fastapi.tiangolo.com/), [Piper TTS](https://github.com/OHF-Voice/piper1-gpl), SQLite, and vanilla JS. Fonts: Fraunces, DM Sans, and DM Mono (SIL Open Font License), bundled locally.