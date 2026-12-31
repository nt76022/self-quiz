"""Database operations for quizzes, attempts, and progress stats."""

from __future__ import annotations

import json
import sqlite3
import uuid
from datetime import datetime

from fastapi import HTTPException

from .db import utcnow

DIFFICULTIES = ("easy", "medium", "hard")


def _new_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:12]}"


def _seconds_between(start_iso: str, end_iso: str) -> int:
    start = datetime.fromisoformat(start_iso)
    end = datetime.fromisoformat(end_iso)
    return max(0, int((end - start).total_seconds()))


# --------------------------------------------------------------------------
# Quizzes
# --------------------------------------------------------------------------

_SUMMARY_SELECT = """
SELECT q.id, q.title, q.description, q.category, q.difficulty,
       q.created_at, q.updated_at,
       (SELECT COUNT(*) FROM questions qq WHERE qq.quiz_id = q.id) AS question_count,
       (SELECT MAX(a.score_percent) FROM attempts a
         WHERE a.quiz_id = q.id AND a.status = 'completed') AS best_score,
       (SELECT COUNT(*) FROM attempts a
         WHERE a.quiz_id = q.id AND a.status = 'completed') AS attempt_count
FROM quizzes q
"""


def _summary_from_row(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"],
        "title": row["title"],
        "description": row["description"],
        "category": row["category"],
        "difficulty": row["difficulty"],
        "question_count": row["question_count"],
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
        "best_score": row["best_score"],
        "attempt_count": row["attempt_count"],
    }


def _quiz_row(conn: sqlite3.Connection, quiz_id: str) -> sqlite3.Row:
    row = conn.execute(_SUMMARY_SELECT + " WHERE q.id = ?", (quiz_id,)).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Quiz not found")
    return row


def list_quizzes(conn: sqlite3.Connection) -> list[dict]:
    rows = conn.execute(_SUMMARY_SELECT + " ORDER BY q.created_at ASC, q.rowid ASC").fetchall()
    return [_summary_from_row(row) for row in rows]


def _insert_questions(conn: sqlite3.Connection, quiz_id: str, questions: list[dict]) -> None:
    for position, question in enumerate(questions):
        question_id = _new_id("qn")
        conn.execute(
            "INSERT INTO questions (id, quiz_id, position, prompt, explanation) VALUES (?, ?, ?, ?, ?)",
            (question_id, quiz_id, position, question["prompt"], question.get("explanation") or ""),
        )
        correct_index = question["correct_index"] if "correct_index" in question else question["answer"]
        for option_position, option_text in enumerate(question["options"]):
            conn.execute(
                "INSERT INTO options (id, question_id, position, text, is_correct) VALUES (?, ?, ?, ?, ?)",
                (_new_id("op"), question_id, option_position, option_text, 1 if option_position == correct_index else 0),
            )


def create_quiz_record(
    conn: sqlite3.Connection,
    payload: dict,
    quiz_id: str | None = None,
    created_at: str | None = None,
) -> dict:
    """Low-level insert used by both the API and the seed data."""
    quiz_id = quiz_id or _new_id("qz")
    now = created_at or utcnow()
    conn.execute(
        "INSERT INTO quizzes (id, title, description, category, difficulty, created_at, updated_at) "
        "VALUES (?, ?, ?, ?, ?, ?, ?)",
        (
            quiz_id,
            payload["title"].strip(),
            (payload.get("description") or "").strip(),
            payload["category"].strip(),
            payload["difficulty"],
            now,
            now,
        ),
    )
    _insert_questions(conn, quiz_id, payload["questions"])
    return get_quiz(conn, quiz_id, include_answers=True)


def create_quiz(conn: sqlite3.Connection, payload: dict) -> dict:
    return create_quiz_record(conn, payload)


def update_quiz(conn: sqlite3.Connection, quiz_id: str, payload: dict) -> dict:
    existing = conn.execute("SELECT id, created_at FROM quizzes WHERE id = ?", (quiz_id,)).fetchone()
    if existing is None:
        raise HTTPException(status_code=404, detail="Quiz not found")
    conn.execute(
        "UPDATE quizzes SET title = ?, description = ?, category = ?, difficulty = ?, updated_at = ? WHERE id = ?",
        (
            payload["title"].strip(),
            (payload.get("description") or "").strip(),
            payload["category"].strip(),
            payload["difficulty"],
            utcnow(),
            quiz_id,
        ),
    )
    conn.execute("DELETE FROM questions WHERE quiz_id = ?", (quiz_id,))
    _insert_questions(conn, quiz_id, payload["questions"])
    return get_quiz(conn, quiz_id, include_answers=True)


def delete_quiz(conn: sqlite3.Connection, quiz_id: str) -> None:
    if conn.execute("SELECT 1 FROM quizzes WHERE id = ?", (quiz_id,)).fetchone() is None:
        raise HTTPException(status_code=404, detail="Quiz not found")
    # Unfinished runs disappear with the quiz; finished attempts stay as history.
    conn.execute("DELETE FROM attempts WHERE quiz_id = ? AND status = 'in_progress'", (quiz_id,))
    conn.execute("DELETE FROM quizzes WHERE id = ?", (quiz_id,))


def get_quiz(conn: sqlite3.Connection, quiz_id: str, include_answers: bool = False) -> dict:
    quiz = _summary_from_row(_quiz_row(conn, quiz_id))
    question_rows = conn.execute(
        "SELECT id, prompt, explanation FROM questions WHERE quiz_id = ? ORDER BY position ASC, rowid ASC",
        (quiz_id,),
    ).fetchall()
    option_rows = conn.execute(
        "SELECT o.id, o.question_id, o.text, o.is_correct "
        "FROM options o JOIN questions q ON q.id = o.question_id "
        "WHERE q.quiz_id = ? ORDER BY o.position ASC, o.rowid ASC",
        (quiz_id,),
    ).fetchall()
    options_by_question: dict[str, list[sqlite3.Row]] = {}
    for option in option_rows:
        options_by_question.setdefault(option["question_id"], []).append(option)

    questions: list[dict] = []
    for row in question_rows:
        options = options_by_question.get(row["id"], [])
        item: dict = {
            "id": row["id"],
            "prompt": row["prompt"],
            "options": [{"id": option["id"], "text": option["text"]} for option in options],
        }
        if include_answers:
            correct = next((option for option in options if option["is_correct"]), None)
            item["correct_option_id"] = correct["id"] if correct is not None else ""
            item["explanation"] = row["explanation"]
        questions.append(item)
    quiz["questions"] = questions
    return quiz


# --------------------------------------------------------------------------
# Attempts
# --------------------------------------------------------------------------


def _attempt_row(conn: sqlite3.Connection, attempt_id: str) -> sqlite3.Row:
    row = conn.execute("SELECT * FROM attempts WHERE id = ?", (attempt_id,)).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Attempt not found")
    return row


def _attempt_summary(conn: sqlite3.Connection, row: sqlite3.Row) -> dict:
    quiz_exists = False
    best_score = None
    if row["quiz_id"] is not None:
        quiz_exists = conn.execute("SELECT 1 FROM quizzes WHERE id = ?", (row["quiz_id"],)).fetchone() is not None
        best_row = conn.execute(
            "SELECT MAX(score_percent) AS best FROM attempts WHERE quiz_id = ? AND status = 'completed'",
            (row["quiz_id"],),
        ).fetchone()
        if best_row is not None and best_row["best"] is not None:
            best_score = round(best_row["best"], 1)
    return {
        "id": row["id"],
        "quiz_id": row["quiz_id"],
        "quiz_title": row["quiz_title"],
        "quiz_category": row["quiz_category"] or None,
        "quiz_difficulty": row["quiz_difficulty"] or None,
        "total_questions": row["total_questions"],
        "correct_answers": row["correct_answers"] if row["status"] == "completed" else None,
        "score_percent": row["score_percent"] if row["status"] == "completed" else None,
        "started_at": row["started_at"],
        "completed_at": row["completed_at"],
        "duration_seconds": row["duration_seconds"] if row["status"] == "completed" else None,
        "status": row["status"],
        "quiz_exists": quiz_exists,
        "quiz_best_score": best_score,
    }


def start_attempt(conn: sqlite3.Connection, quiz_id: str) -> dict:
    quiz = conn.execute(
        "SELECT q.id, q.title, q.category, q.difficulty, "
        "(SELECT COUNT(*) FROM questions qq WHERE qq.quiz_id = q.id) AS total "
        "FROM quizzes q WHERE q.id = ?",
        (quiz_id,),
    ).fetchone()
    if quiz is None:
        raise HTTPException(status_code=404, detail="Quiz not found")
    if quiz["total"] == 0:
        raise HTTPException(status_code=409, detail="This quiz has no questions yet")
    attempt_id = _new_id("at")
    started_at = utcnow()
    conn.execute(
        "INSERT INTO attempts (id, quiz_id, quiz_title, quiz_category, quiz_difficulty, total_questions, started_at, status) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, 'in_progress')",
        (attempt_id, quiz_id, quiz["title"], quiz["category"], quiz["difficulty"], quiz["total"], started_at),
    )
    return {
        "id": attempt_id,
        "quiz_id": quiz_id,
        "quiz_title": quiz["title"],
        "total_questions": quiz["total"],
        "started_at": started_at,
        "status": "in_progress",
    }


def _finalize_attempt(conn: sqlite3.Connection, row: sqlite3.Row) -> None:
    counts = conn.execute(
        "SELECT COUNT(*) AS answered, COALESCE(SUM(is_correct), 0) AS correct "
        "FROM attempt_answers WHERE attempt_id = ?",
        (row["id"],),
    ).fetchone()
    if counts["answered"] < row["total_questions"]:
        raise HTTPException(
            status_code=409,
            detail=f"Answer every question first ({counts['answered']} of {row['total_questions']} answered)",
        )
    completed_at = utcnow()
    correct = int(counts["correct"])
    total = int(row["total_questions"])
    score = round((correct / total) * 100.0, 1) if total else 0.0
    conn.execute(
        "UPDATE attempts SET status = 'completed', correct_answers = ?, score_percent = ?, "
        "completed_at = ?, duration_seconds = ? WHERE id = ?",
        (correct, score, completed_at, _seconds_between(row["started_at"], completed_at), row["id"]),
    )


def submit_answer(conn: sqlite3.Connection, attempt_id: str, question_id: str, selected_option_id: str) -> dict:
    row = _attempt_row(conn, attempt_id)
    if row["status"] == "completed":
        raise HTTPException(status_code=409, detail="This attempt is already complete")
    quiz_id = row["quiz_id"]
    if quiz_id is None:
        raise HTTPException(status_code=409, detail="The quiz for this attempt is no longer available")

    question = conn.execute(
        "SELECT id, prompt, explanation, position FROM questions WHERE id = ? AND quiz_id = ?",
        (question_id, quiz_id),
    ).fetchone()
    if question is None:
        raise HTTPException(status_code=404, detail="Question not found in this quiz")

    options = conn.execute(
        "SELECT id, text, is_correct FROM options WHERE question_id = ? ORDER BY position ASC, rowid ASC",
        (question_id,),
    ).fetchall()
    selected = next((option for option in options if option["id"] == selected_option_id), None)
    if selected is None:
        raise HTTPException(status_code=400, detail="Selected option does not belong to this question")
    correct = next((option for option in options if option["is_correct"]), None)
    if correct is None:  # pragma: no cover - impossible for quizzes created through the API
        raise HTTPException(status_code=500, detail="This question has no correct answer configured")

    if conn.execute(
        "SELECT 1 FROM attempt_answers WHERE attempt_id = ? AND question_id = ?",
        (attempt_id, question_id),
    ).fetchone() is not None:
        raise HTTPException(status_code=409, detail="This question has already been answered")

    is_correct = 1 if selected["id"] == correct["id"] else 0
    answered_at = utcnow()
    snapshot_options = [{"id": option["id"], "text": option["text"]} for option in options]
    try:
        conn.execute(
            "INSERT INTO attempt_answers (attempt_id, question_id, question_position, question_prompt, options_json, "
            "explanation, selected_option_id, selected_text, correct_option_id, correct_text, is_correct, answered_at) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (
                attempt_id,
                question_id,
                int(question["position"]),
                question["prompt"],
                json.dumps(snapshot_options, ensure_ascii=False),
                question["explanation"],
                selected["id"],
                selected["text"],
                correct["id"],
                correct["text"],
                is_correct,
                answered_at,
            ),
        )
    except sqlite3.IntegrityError as exc:
        raise HTTPException(status_code=409, detail="This question has already been answered") from exc

    counts = conn.execute(
        "SELECT COUNT(*) AS answered, COALESCE(SUM(is_correct), 0) AS correct "
        "FROM attempt_answers WHERE attempt_id = ?",
        (attempt_id,),
    ).fetchone()
    answered_count = int(counts["answered"])
    correct_count = int(counts["correct"])
    completed = answered_count >= int(row["total_questions"])
    if completed:
        _finalize_attempt(conn, row)
    summary = _attempt_summary(conn, _attempt_row(conn, attempt_id))
    return {
        "question_id": question_id,
        "selected_option_id": selected_option_id,
        "correct_option_id": correct["id"],
        "is_correct": bool(is_correct),
        "explanation": question["explanation"],
        "answered_count": answered_count,
        "correct_count": correct_count,
        "total_questions": int(row["total_questions"]),
        "completed": completed,
        "attempt": summary if completed else None,
    }


def complete_attempt(conn: sqlite3.Connection, attempt_id: str) -> dict:
    row = _attempt_row(conn, attempt_id)
    if row["status"] != "completed":
        _finalize_attempt(conn, row)
    return get_attempt(conn, attempt_id)


def get_attempt(conn: sqlite3.Connection, attempt_id: str) -> dict:
    row = _attempt_row(conn, attempt_id)
    summary = _attempt_summary(conn, row)
    answer_rows = conn.execute(
        "SELECT * FROM attempt_answers WHERE attempt_id = ? ORDER BY question_position ASC, id ASC",
        (attempt_id,),
    ).fetchall()
    answers = []
    for answer in answer_rows:
        try:
            options = json.loads(answer["options_json"])
        except (TypeError, ValueError):
            options = []
        answers.append(
            {
                "question_id": answer["question_id"],
                "position": answer["question_position"],
                "prompt": answer["question_prompt"],
                "options": options,
                "selected_option_id": answer["selected_option_id"],
                "correct_option_id": answer["correct_option_id"],
                "is_correct": bool(answer["is_correct"]),
                "explanation": answer["explanation"],
                "answered_at": answer["answered_at"],
            }
        )
    summary["answers"] = answers
    return summary


def list_attempts(conn: sqlite3.Connection, limit: int = 20, quiz_id: str | None = None) -> list[dict]:
    sql = "SELECT * FROM attempts WHERE status = 'completed'"
    params: list = []
    if quiz_id:
        sql += " AND quiz_id = ?"
        params.append(quiz_id)
    sql += " ORDER BY completed_at DESC, rowid DESC LIMIT ?"
    params.append(limit)
    rows = conn.execute(sql, params).fetchall()
    return [_attempt_summary(conn, row) for row in rows]


# --------------------------------------------------------------------------
# Progress stats
# --------------------------------------------------------------------------


def get_stats(conn: sqlite3.Connection) -> dict:
    quiz_row = conn.execute(
        "SELECT (SELECT COUNT(*) FROM quizzes) AS quizzes, (SELECT COUNT(*) FROM questions) AS questions"
    ).fetchone()
    totals = conn.execute(
        "SELECT COUNT(*) AS attempts, "
        "COALESCE(SUM(correct_answers), 0) AS correct, "
        "COALESCE(SUM(total_questions), 0) AS answered, "
        "COALESCE(SUM(duration_seconds), 0) AS study_seconds, "
        "AVG(score_percent) AS average_score, "
        "MAX(score_percent) AS best_score "
        "FROM attempts WHERE status = 'completed'"
    ).fetchone()
    answered = int(totals["answered"])
    correct = int(totals["correct"])
    average = totals["average_score"]
    best = totals["best_score"]
    return {
        "quiz_count": int(quiz_row["quizzes"]),
        "question_count": int(quiz_row["questions"]),
        "completed_attempts": int(totals["attempts"]),
        "total_answered": answered,
        "total_correct": correct,
        "correct_percent": round(correct / answered * 100.0, 1) if answered else None,
        "average_score": round(average, 1) if average is not None else None,
        "best_score": round(best, 1) if best is not None else None,
        "total_study_seconds": int(totals["study_seconds"] or 0),
        "recent_attempts": list_attempts(conn, limit=5),
    }