"""API + Piper TTS tests for Aloud.

Run with:  .venv/bin/python -m unittest discover -s tests -v
The suite uses a temporary database and audio cache; your real data/ folder is untouched.
"""

from __future__ import annotations

import io
import os
import tempfile
import time
import unittest
import wave
from pathlib import Path

# Configure an isolated instance BEFORE importing the app.
_TEMP_DIR = tempfile.TemporaryDirectory(prefix="aloud-test-")
os.environ["ALOUD_DATA_DIR"] = _TEMP_DIR.name
os.environ["ALOUD_PRELOAD_TTS"] = "0"
os.environ["ALOUD_SEED"] = "1"

import warnings

warnings.filterwarnings("ignore", category=DeprecationWarning)

from fastapi.testclient import TestClient

from app import __version__, seed
from app.db import connect, init_schema
from app.main import app
from app.tts import TTSError, TTSService

COUNTER = [0]
STAMP = str(int(time.time() * 1000))


def unique(prefix: str) -> str:
    COUNTER[0] += 1
    return f"{prefix} {STAMP}-{COUNTER[0]}"


def make_questions(count: int = 2, options: int = 4, correct: int = 1):
    questions = []
    for index in range(count):
        questions.append(
            {
                "prompt": f"Sample question number {index + 1}?",
                "options": [f"Choice {chr(65 + option)} for Q{index + 1}" for option in range(options)],
                "correct_index": min(correct, options - 1),
                "explanation": f"Explanation for question {index + 1}.",
            }
        )
    return questions


class AloudApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)
        cls.client.__enter__()

    @classmethod
    def tearDownClass(cls):
        cls.client.__exit__(None, None, None)
        _TEMP_DIR.cleanup()

    # ----- helpers --------------------------------------------------------

    def create_quiz(self, title=None, questions=None, category="Science", difficulty="easy", description="A test quiz."):
        payload = {
            "title": title or unique("Test Quiz"),
            "description": description,
            "category": category,
            "difficulty": difficulty,
            "questions": questions if questions is not None else make_questions(2),
        }
        response = self.client.post("/api/quizzes", json=payload)
        self.assertEqual(response.status_code, 201, response.text)
        return response.json()

    def play_quiz(self, quiz_id: str, correct_count: int):
        """Complete a quiz answering the first `correct_count` questions correctly."""
        detail = self.client.get(f"/api/quizzes/{quiz_id}?answers=true").json()
        started = self.client.post(f"/api/quizzes/{quiz_id}/attempts")
        self.assertEqual(started.status_code, 201, started.text)
        attempt_id = started.json()["id"]
        last = None
        for index, question in enumerate(detail["questions"]):
            options = question["options"]
            correct_id = question["correct_option_id"]
            if index < correct_count:
                chosen = correct_id
            else:
                chosen = next(option["id"] for option in options if option["id"] != correct_id)
            last = self.client.post(
                f"/api/attempts/{attempt_id}/answers",
                json={"question_id": question["id"], "selected_option_id": chosen},
            )
            self.assertEqual(last.status_code, 201, last.text)
        self.assertTrue(last.json()["completed"])
        return attempt_id, detail

    # ----- system ---------------------------------------------------------

    def test_01_system_and_seed_data(self):
        index = self.client.get("/api")
        self.assertEqual(index.status_code, 200)
        self.assertEqual(index.json()["version"], __version__)
        self.assertIn("quizzes", index.json()["endpoints"])

        health = self.client.get("/api/health").json()
        self.assertEqual(health["status"], "ok")
        self.assertEqual(health["version"], __version__)
        self.assertGreaterEqual(health["quizzes"], 6)
        self.assertEqual(health["questions"], health["quizzes"] * 5)
        self.assertEqual(health["tts"]["engine"], "Piper TTS")
        self.assertIn("available", health["tts"])

        schema = self.client.get("/openapi.json")
        self.assertEqual(schema.status_code, 200)
        paths = schema.json()["paths"]
        for path in ("/api/quizzes", "/api/quizzes/{quiz_id}", "/api/attempts/{attempt_id}/answers", "/api/tts", "/api/stats"):
            self.assertIn(path, paths)

        for path in ("/", "/docs", "/redoc", "/static/app.js", "/static/styles.css", "/static/fonts.css", "/favicon.ico"):
            self.assertEqual(self.client.get(path).status_code, 200, path)
        page = self.client.get("/").text
        self.assertIn("Aloud", page)
        self.assertIn("/static/app.js", page)

        quizzes = self.client.get("/api/quizzes").json()
        self.assertEqual([quiz["id"] for quiz in quizzes[:6]], [
            "the-living-world", "around-the-globe", "how-tech-works", "turning-points", "sound-and-stage", "mind-benders",
        ])
        first = quizzes[0]
        self.assertEqual(first["title"], "The Living World")
        self.assertEqual(first["question_count"], 5)
        self.assertEqual(first["attempt_count"], 0)
        self.assertIsNone(first["best_score"])
        self.assertNotIn("questions", first)

    def test_02_quiz_listing_filters_and_search(self):
        science = self.client.get("/api/quizzes", params={"category": "science"}).json()
        self.assertEqual([quiz["id"] for quiz in science], ["the-living-world"])
        hard = self.client.get("/api/quizzes", params={"difficulty": "hard"}).json()
        self.assertEqual([quiz["id"] for quiz in hard], ["turning-points"])
        ocean = self.client.get("/api/quizzes", params={"q": "OCEAN"}).json()
        self.assertEqual([quiz["id"] for quiz in ocean], ["around-the-globe"])
        combined = self.client.get("/api/quizzes", params={"category": "Science", "difficulty": "medium"}).json()
        self.assertEqual(combined, [])
        self.assertEqual(self.client.get("/api/quizzes", params={"q": "no-such-quiz-xyz"}).json(), [])
        self.assertEqual(self.client.get("/api/quizzes", params={"difficulty": "impossible"}).status_code, 422)

    def test_03_quiz_detail_hides_and_reveals_answers(self):
        public = self.client.get("/api/quizzes/the-living-world")
        self.assertEqual(public.status_code, 200)
        quiz = public.json()
        self.assertEqual(len(quiz["questions"]), 5)
        for question in quiz["questions"]:
            self.assertEqual(len(question["options"]), 4)
            self.assertNotIn("correct_option_id", question)
            self.assertNotIn("explanation", question)

        full = self.client.get("/api/quizzes/the-living-world", params={"answers": "true"}).json()
        self.assertEqual(full["title"], "The Living World")
        for question in full["questions"]:
            option_ids = [option["id"] for option in question["options"]]
            self.assertIn(question["correct_option_id"], option_ids)
            self.assertTrue(question["explanation"])
        heart = next(q for q in full["questions"] if "pumps blood" in q["prompt"])
        correct = next(o for o in heart["options"] if o["id"] == heart["correct_option_id"])
        self.assertEqual(correct["text"], "The heart")

        missing = self.client.get("/api/quizzes/does-not-exist")
        self.assertEqual(missing.status_code, 404)
        self.assertEqual(missing.json()["detail"], "Quiz not found")

    # ----- quiz CRUD ------------------------------------------------------

    def test_04_create_quiz_and_validation(self):
        title = unique("Kitchen Science")
        payload = {
            "title": f"  {title}  ",
            "description": "  Tiny experiments.  ",
            "category": "Science",
            "difficulty": "medium",
            "questions": make_questions(3, options=4, correct=2),
        }
        response = self.client.post("/api/quizzes", json=payload)
        self.assertEqual(response.status_code, 201, response.text)
        quiz = response.json()
        self.assertEqual(quiz["title"], title)
        self.assertEqual(quiz["description"], "Tiny experiments.")
        self.assertEqual(quiz["question_count"], 3)
        self.assertEqual(len(quiz["questions"]), 3)
        for index, question in enumerate(quiz["questions"], start=1):
            self.assertTrue(question["id"])
            self.assertEqual(question["options"][2]["id"], question["correct_option_id"])
            self.assertEqual(question["explanation"], f"Explanation for question {index}.")
        listed = self.client.get("/api/quizzes", params={"q": title}).json()
        self.assertEqual([item["id"] for item in listed], [quiz["id"]])

        invalid_payloads = [
            {**payload, "title": "  "},
            {**payload, "title": "ab"},
            {**payload, "description": "x" * 201},
            {**payload, "category": "x"},
            {**payload, "difficulty": "extreme"},
            {**payload, "questions": []},
            {**payload, "questions": make_questions(21)},
            {**payload, "questions": [{**make_questions(1)[0], "prompt": "  "}]},
            {**payload, "questions": [{**make_questions(1)[0], "options": ["Only one"]}]},
            {**payload, "questions": [{**make_questions(1)[0], "options": ["A", "A", "B"], "correct_index": 0}]},
            {**payload, "questions": [{**make_questions(1)[0], "options": ["A", "  ", "B"], "correct_index": 0}]},
            {**payload, "questions": [{**make_questions(1)[0], "correct_index": 9}]},
        ]
        before = len(self.client.get("/api/quizzes").json())
        for index, bad in enumerate(invalid_payloads):
            with self.subTest(index=index):
                result = self.client.post("/api/quizzes", json=bad)
                self.assertEqual(result.status_code, 422, result.text)
        after = len(self.client.get("/api/quizzes").json())
        self.assertEqual(before, after, "Invalid payloads must not create quizzes")

    def test_05_update_delete_and_attempt_snapshots(self):
        quiz = self.create_quiz(questions=make_questions(2))
        quiz_id = quiz["id"]
        old_question = quiz["questions"][0]
        old_prompt = old_question["prompt"]
        old_options = [option["text"] for option in old_question["options"]]

        attempt_id, _detail = self.play_quiz(quiz_id, correct_count=2)
        result_before = self.client.get(f"/api/attempts/{attempt_id}").json()
        self.assertEqual(result_before["score_percent"], 100.0)
        self.assertEqual(result_before["quiz_best_score"], 100.0)
        self.assertEqual(result_before["quiz_category"], "Science")

        # PUT replaces the questions, but old attempts keep their snapshot.
        new_questions = [
            {
                "prompt": "What is the new first question?",
                "options": ["Alpha", "Beta", "Gamma"],
                "correct_index": 0,
                "explanation": "Alpha comes first.",
            }
        ]
        update = self.client.put(
            f"/api/quizzes/{quiz_id}",
            json={
                "title": quiz["title"] + " (revised)",
                "description": "Updated description",
                "category": "Logic",
                "difficulty": "hard",
                "questions": new_questions,
            },
        )
        self.assertEqual(update.status_code, 200, update.text)
        edited = update.json()
        self.assertEqual(edited["question_count"], 1)
        self.assertEqual(edited["difficulty"], "hard")
        self.assertEqual(edited["questions"][0]["prompt"], "What is the new first question?")
        self.assertEqual(edited["questions"][0]["options"], [{"id": edited["questions"][0]["options"][0]["id"], "text": "Alpha"}, {"id": edited["questions"][0]["options"][1]["id"], "text": "Beta"}, {"id": edited["questions"][0]["options"][2]["id"], "text": "Gamma"}])
        self.assertEqual(edited["questions"][0]["correct_option_id"], edited["questions"][0]["options"][0]["id"])

        result_after = self.client.get(f"/api/attempts/{attempt_id}").json()
        self.assertEqual(result_after["answers"][0]["prompt"], old_prompt)
        self.assertEqual([option["text"] for option in result_after["answers"][0]["options"]], old_options)
        self.assertEqual(result_after["quiz_best_score"], 100.0)
        self.assertEqual(result_after["quiz_title"], quiz["title"])

        # Start an unfinished attempt, then delete the quiz.
        unfinished = self.client.post(f"/api/quizzes/{quiz_id}/attempts").json()
        deleted = self.client.delete(f"/api/quizzes/{quiz_id}")
        self.assertEqual(deleted.status_code, 204)
        self.assertEqual(deleted.content, b"")
        self.assertEqual(self.client.get(f"/api/quizzes/{quiz_id}").status_code, 404)
        gone_payload = {
            "title": "Gone quiz",
            "description": "",
            "category": "Logic",
            "difficulty": "easy",
            "questions": new_questions,
        }
        self.assertEqual(self.client.put(f"/api/quizzes/{quiz_id}", json=gone_payload).status_code, 404)
        self.assertEqual(self.client.delete(f"/api/quizzes/{quiz_id}").status_code, 404)

        # Unfinished attempts vanish; completed attempts stay as snapshots.
        self.assertEqual(self.client.get(f"/api/attempts/{unfinished['id']}").status_code, 404)
        history = self.client.get(f"/api/attempts/{attempt_id}")
        self.assertEqual(history.status_code, 200)
        snapshot = history.json()
        self.assertIsNone(snapshot["quiz_id"])
        self.assertFalse(snapshot["quiz_exists"])
        self.assertIsNone(snapshot["quiz_best_score"])
        self.assertEqual(snapshot["quiz_category"], "Science")
        self.assertEqual(snapshot["quiz_title"], quiz["title"])
        self.assertEqual(snapshot["answers"][0]["prompt"], old_prompt)
        self.assertEqual(self.client.post(f"/api/attempts/{unfinished['id']}/answers", json={"question_id": "x", "selected_option_id": "y"}).status_code, 404)

    # ----- attempts -------------------------------------------------------

    def test_06_attempt_flow_scoring_and_errors(self):
        quiz = self.create_quiz(questions=make_questions(3, options=4, correct=1))
        quiz_id = quiz["id"]
        detail = self.client.get(f"/api/quizzes/{quiz_id}?answers=true").json()
        q1, q2, q3 = detail["questions"]
        stats_before = self.client.get("/api/stats").json()

        started = self.client.post(f"/api/quizzes/{quiz_id}/attempts")
        self.assertEqual(started.status_code, 201)
        attempt = started.json()
        self.assertEqual(attempt["status"], "in_progress")
        self.assertEqual(attempt["total_questions"], 3)
        self.assertEqual(attempt["quiz_title"], quiz["title"])
        attempt_id = attempt["id"]

        wrong_option = next(option for option in q1["options"] if option["id"] != q1["correct_option_id"])
        # Invalid submissions before any valid answer.
        self.assertEqual(self.client.post(f"/api/attempts/{attempt_id}/answers", json={"question_id": q1["id"], "selected_option_id": "op_bogus"}).status_code, 400)
        self.assertEqual(self.client.post(f"/api/attempts/{attempt_id}/answers", json={"question_id": "qn_bogus", "selected_option_id": q1["correct_option_id"]}).status_code, 404)
        self.assertEqual(self.client.post(f"/api/attempts/{attempt_id}/answers", json={"question_id": q2["id"]}).status_code, 422)
        early = self.client.post(f"/api/attempts/{attempt_id}/complete")
        self.assertEqual(early.status_code, 409)
        self.assertIn("0 of 3", early.json()["detail"])

        # First answer is wrong.
        first = self.client.post(f"/api/attempts/{attempt_id}/answers", json={"question_id": q1["id"], "selected_option_id": wrong_option["id"]})
        self.assertEqual(first.status_code, 201, first.text)
        first_body = first.json()
        self.assertFalse(first_body["is_correct"])
        self.assertEqual(first_body["correct_option_id"], q1["correct_option_id"])
        self.assertEqual(first_body["selected_option_id"], wrong_option["id"])
        self.assertEqual(first_body["explanation"], q1["explanation"])
        self.assertEqual((first_body["answered_count"], first_body["correct_count"], first_body["total_questions"]), (1, 0, 3))
        self.assertFalse(first_body["completed"])
        self.assertIsNone(first_body["attempt"])

        # Same question cannot be answered twice.
        again = self.client.post(f"/api/attempts/{attempt_id}/answers", json={"question_id": q1["id"], "selected_option_id": q1["correct_option_id"]})
        self.assertEqual(again.status_code, 409)
        self.assertIn("already been answered", again.json()["detail"])

        # Next two answers are correct.
        second = self.client.post(f"/api/attempts/{attempt_id}/answers", json={"question_id": q2["id"], "selected_option_id": q2["correct_option_id"]})
        self.assertEqual(second.status_code, 201)
        second_body = second.json()
        self.assertTrue(second_body["is_correct"])
        self.assertEqual((second_body["answered_count"], second_body["correct_count"]), (2, 1))
        self.assertFalse(second_body["completed"])

        # Still cannot complete with one question unanswered.
        self.assertEqual(self.client.post(f"/api/attempts/{attempt_id}/complete").status_code, 409)

        third = self.client.post(f"/api/attempts/{attempt_id}/answers", json={"question_id": q3["id"], "selected_option_id": q3["correct_option_id"]})
        self.assertEqual(third.status_code, 201)
        third_body = third.json()
        self.assertTrue(third_body["completed"])
        self.assertEqual((third_body["answered_count"], third_body["correct_count"]), (3, 2))
        self.assertEqual(third_body["attempt"]["status"], "completed")
        self.assertEqual(third_body["attempt"]["score_percent"], 66.7)
        self.assertEqual(third_body["attempt"]["correct_answers"], 2)
        self.assertIsNotNone(third_body["attempt"]["completed_at"])
        self.assertGreaterEqual(third_body["attempt"]["duration_seconds"], 0)
        self.assertEqual(third_body["attempt"]["quiz_best_score"], 66.7)

        # Completed attempts reject new answers; complete is idempotent.
        after_complete = self.client.post(f"/api/attempts/{attempt_id}/answers", json={"question_id": q3["id"], "selected_option_id": q3["correct_option_id"]})
        self.assertEqual(after_complete.status_code, 409)
        self.assertIn("already complete", after_complete.json()["detail"])
        completed = self.client.post(f"/api/attempts/{attempt_id}/complete")
        self.assertEqual(completed.status_code, 200)
        result = completed.json()
        self.assertEqual(result["score_percent"], 66.7)
        self.assertEqual(len(result["answers"]), 3)
        self.assertEqual([answer["position"] for answer in result["answers"]], [0, 1, 2])
        self.assertEqual([answer["is_correct"] for answer in result["answers"]], [False, True, True])
        self.assertEqual(result["quiz_id"], quiz_id)
        self.assertTrue(result["quiz_exists"])
        self.assertEqual(result["answers"][0]["options"], q1["options"])
        self.assertEqual(result["answers"][0]["explanation"], q1["explanation"])

        # A fresh attempt on the same quiz has independent state and lower score can't overwrite best.
        second_attempt_id, _ = self.play_quiz(quiz_id, correct_count=1)
        second_result = self.client.get(f"/api/attempts/{second_attempt_id}").json()
        self.assertEqual(second_result["score_percent"], 33.3)
        self.assertEqual(second_result["quiz_best_score"], 66.7)
        listed = self.client.get("/api/quizzes", params={"q": quiz["title"]}).json()[0]
        self.assertEqual(listed["best_score"], 66.7)
        self.assertEqual(listed["attempt_count"], 2)
        attempts = self.client.get("/api/attempts", params={"quiz_id": quiz_id}).json()
        self.assertEqual({item["id"] for item in attempts}, {attempt_id, second_attempt_id})

        stats_after = self.client.get("/api/stats").json()
        self.assertEqual(stats_after["completed_attempts"], stats_before["completed_attempts"] + 2)
        self.assertEqual(stats_after["total_answered"], stats_before["total_answered"] + 6)
        self.assertEqual(stats_after["total_correct"], stats_before["total_correct"] + 3)

    def test_07_attempt_missing_resources(self):
        self.assertEqual(self.client.post("/api/quizzes/nope/attempts").status_code, 404)
        self.assertEqual(self.client.post("/api/attempts/at_nope/answers", json={"question_id": "x", "selected_option_id": "y"}).status_code, 404)
        self.assertEqual(self.client.post("/api/attempts/at_nope/complete").status_code, 404)
        self.assertEqual(self.client.get("/api/attempts/at_nope").status_code, 404)

    def test_08_progress_stats_are_consistent(self):
        stats = self.client.get("/api/stats").json()
        self.assertEqual(stats["quiz_count"], len(self.client.get("/api/quizzes").json()))
        self.assertEqual(stats["question_count"], sum(quiz["question_count"] for quiz in self.client.get("/api/quizzes").json()))
        attempts = self.client.get("/api/attempts", params={"limit": 100}).json()
        self.assertEqual(stats["completed_attempts"], len(attempts))
        self.assertEqual(stats["total_answered"], sum(item["total_questions"] for item in attempts))
        self.assertEqual(stats["total_correct"], sum(item["correct_answers"] for item in attempts))
        self.assertEqual(len(stats["recent_attempts"]), min(5, len(attempts)))
        if attempts:
            self.assertEqual(stats["recent_attempts"][0]["id"], attempts[0]["id"])
            computed_average = round(sum(item["score_percent"] for item in attempts) / len(attempts), 1)
            self.assertAlmostEqual(stats["average_score"], computed_average, places=1)
            self.assertAlmostEqual(stats["correct_percent"], round(stats["total_correct"] / stats["total_answered"] * 100, 1), places=1)
            self.assertEqual(stats["best_score"], max(item["score_percent"] for item in attempts))
        self.assertTrue(all(item["status"] == "completed" for item in attempts))
        self.assertLessEqual(len(self.client.get("/api/attempts", params={"limit": 1}).json()), 1)
        self.assertEqual(self.client.get("/api/attempts", params={"limit": 0}).status_code, 422)
        self.assertEqual(self.client.get("/api/attempts", params={"limit": 101}).status_code, 422)

    # ----- Piper TTS ------------------------------------------------------

    def test_09_tts_endpoint_audio_cache_and_validation(self):
        health = self.client.get("/api/health").json()
        if not health["tts"]["available"]:
            self.skipTest("No Piper voice model is configured on this machine")

        voices = self.client.get("/api/tts/voices")
        self.assertEqual(voices.status_code, 200)
        voice_data = voices.json()
        self.assertEqual(voice_data["engine"], "Piper TTS")
        self.assertEqual(len(voice_data["voices"]), 1)
        self.assertTrue(voice_data["voices"][0]["default"])
        self.assertTrue(voice_data["voices"][0]["available"])
        self.assertEqual(voice_data["default"], voice_data["voices"][0]["id"])
        status = self.client.get("/api/tts/status").json()
        self.assertEqual(status["engine"], "Piper TTS")
        self.assertTrue(status["available"])

        text = f"Which planet is known as the Red Planet? Test clip {STAMP}."
        first = self.client.post("/api/tts", json={"text": f"  {text}  ", "speed": 1.0})
        self.assertEqual(first.status_code, 200, first.text[:300])
        self.assertEqual(first.headers["content-type"], "audio/wav")
        self.assertIn(first.headers["x-aloud-cache"], {"hit", "miss"})
        self.assertIn("x-aloud-duration", first.headers)
        self.assertIn("x-aloud-cache-key", first.headers)
        audio_bytes = first.content
        self.assertGreater(len(audio_bytes), 1000)
        self.assertEqual(audio_bytes[:4], b"RIFF")
        self.assertEqual(audio_bytes[8:12], b"WAVE")
        with wave.open(io.BytesIO(audio_bytes), "rb") as clip:
            self.assertEqual(clip.getnchannels(), 1)
            self.assertEqual(clip.getsampwidth(), 2)
            self.assertGreater(clip.getframerate(), 8000)
            self.assertGreater(clip.getnframes(), 1000)

        second = self.client.post("/api/tts", json={"text": text, "speed": 1.0})
        self.assertEqual(second.status_code, 200)
        self.assertEqual(second.headers["x-aloud-cache"], "hit")
        self.assertEqual(second.content, audio_bytes)
        self.assertEqual(second.headers["x-aloud-cache-key"], first.headers["x-aloud-cache-key"])

        # A different speed is a different cache key and clip.
        slower = self.client.post("/api/tts", json={"text": text, "speed": 0.8})
        self.assertEqual(slower.status_code, 200)
        self.assertNotEqual(slower.headers["x-aloud-cache-key"], first.headers["x-aloud-cache-key"])
        self.assertEqual(slower.content[:4], b"RIFF")
        self.assertNotEqual(slower.content, audio_bytes)

        # Cache cleanup keeps the newest files and respects the limit.
        self.assertGreaterEqual(int(self.client.post("/api/tts", json={"text": f"Another clip {STAMP}"}).headers["x-aloud-duration"].split(".")[0] or "0"), 0)
        status_after = self.client.get("/api/tts/status").json()
        self.assertGreaterEqual(status_after["cache_files"], 2)
        self.assertTrue(status_after["loaded"])

        for bad in (
            {"text": ""},
            {"text": "   "},
            {"text": "x" * 601},
            {"text": "ok", "speed": 0.1},
            {"text": "ok", "speed": 3.0},
            {"text": "ok", "speed": "fast"},
        ):
            with self.subTest(bad=bad):
                self.assertEqual(self.client.post("/api/tts", json=bad).status_code, 422)

    def test_10_tts_without_model_reports_helpful_error(self):
        cache_dir = Path(_TEMP_DIR.name) / "unit-tts-cache"
        service = TTSService(model_path=None, cache_dir=cache_dir)
        status = service.status()
        self.assertFalse(status["available"])
        self.assertFalse(status["loaded"])
        self.assertIsNone(status["voice"])
        self.assertIn("PIPER_MODEL", status["error"])
        voices = service.voices()
        self.assertEqual(voices["voices"], [])
        self.assertIsNone(voices["default"])
        with self.assertRaises(TTSError) as context:
            service.synthesize("Hello there")
        self.assertIn("PIPER_MODEL", str(context.exception))

        missing = TTSService(model_path=cache_dir / "ghost.onnx", cache_dir=cache_dir)
        self.assertFalse(missing.status()["available"])
        self.assertIn("ghost.onnx", missing.status()["error"])

    def test_11_voice_descriptions_and_cache_pruning(self):
        from app.tts import describe_voice

        self.assertEqual(describe_voice("en_GB-cori-high"), ("Cori · UK English", "high", "en_GB"))
        self.assertEqual(describe_voice("en_US-lessac-medium"), ("Lessac · US English", "medium", "en_US"))
        self.assertEqual(describe_voice("xx_YY-voice"), ("Voice", None, "xx_YY"))

        cache_dir = Path(_TEMP_DIR.name) / "prune-cache"
        cache_dir.mkdir(parents=True, exist_ok=True)
        for index in range(5):
            path = cache_dir / f"old-{index}.wav"
            path.write_bytes(b"RIFF" + b"\0" * 100)
            os.utime(path, (1000 + index, 1000 + index))
        service = TTSService(model_path=None, cache_dir=cache_dir, max_cache_files=3)
        service._prune_cache()
        remaining = sorted(path.name for path in cache_dir.glob("*.wav"))
        self.assertEqual(remaining, ["old-2.wav", "old-3.wav", "old-4.wav"])
        self.assertEqual(service.cache_file_count(), 3)

    def test_12_seeding_only_happens_once(self):
        db_path = Path(_TEMP_DIR.name) / "seed-once.db"
        conn = connect(db_path)
        try:
            init_schema(conn)
            self.assertTrue(seed.seed_if_needed(conn))
            conn.commit()
            count = conn.execute("SELECT COUNT(*) AS n FROM quizzes").fetchone()["n"]
            self.assertEqual(count, len(seed.SEED_QUIZZES))
            self.assertFalse(seed.seed_if_needed(conn))
            conn.execute("DELETE FROM quizzes")
            conn.commit()
            self.assertFalse(seed.seed_if_needed(conn), "Deleting every quiz must not trigger re-seeding")
            self.assertEqual(conn.execute("SELECT COUNT(*) AS n FROM quizzes").fetchone()["n"], 0)
        finally:
            conn.close()

        # Every starter question has unique non-empty options and a valid answer index.
        for quiz in seed.SEED_QUIZZES:
            self.assertGreaterEqual(len(quiz["questions"]), 1)
            for question in quiz["questions"]:
                self.assertGreaterEqual(len(question["options"]), 2)
                self.assertLess(question["answer"], len(question["options"]))
                self.assertEqual(len(question["options"]), len(set(question["options"])))
                self.assertTrue(question["explanation"])


if __name__ == "__main__":
    unittest.main(verbosity=2)