"""Pydantic request and response models — these also power the OpenAPI docs."""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import BaseModel, Field, StringConstraints, field_validator, model_validator

TitleStr = Annotated[str, StringConstraints(strip_whitespace=True, min_length=3, max_length=80)]
DescriptionStr = Annotated[str, StringConstraints(strip_whitespace=True, max_length=200)]
CategoryStr = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=24)]
PromptStr = Annotated[str, StringConstraints(strip_whitespace=True, min_length=3, max_length=320)]
OptionStr = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=140)]
ExplanationStr = Annotated[str, StringConstraints(strip_whitespace=True, max_length=400)]
TTSStr = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=600)]

Difficulty = Literal["easy", "medium", "hard"]


class QuizBase(BaseModel):
    title: TitleStr
    description: DescriptionStr = ""
    category: CategoryStr
    difficulty: Difficulty

    @field_validator("description", mode="before")
    @classmethod
    def _none_description(cls, value):
        return "" if value is None else value


class QuestionIn(BaseModel):
    model_config = {"json_schema_extra": {
        "example": {
            "prompt": "Which planet is known as the Red Planet?",
            "options": ["Venus", "Mars", "Jupiter", "Mercury"],
            "correct_index": 1,
            "explanation": "Mars looks red because its surface is rich in iron oxide.",
        }
    }}

    prompt: PromptStr
    options: list[OptionStr] = Field(min_length=2, max_length=6)
    correct_index: int = Field(ge=0, description="Zero-based index of the correct answer in options.")
    explanation: ExplanationStr = ""

    @field_validator("explanation", mode="before")
    @classmethod
    def _none_explanation(cls, value):
        return "" if value is None else value

    @model_validator(mode="after")
    def _check_correct_and_unique(self):
        if self.correct_index >= len(self.options):
            raise ValueError("correct_index must point to one of the answer options")
        folded = [option.casefold() for option in self.options]
        if len(set(folded)) != len(folded):
            raise ValueError("Answer options must be unique within a question")
        return self


class QuizIn(QuizBase):
    model_config = {"json_schema_extra": {
        "example": {
            "title": "Space Basics",
            "description": "A short cosmic warm-up.",
            "category": "Science",
            "difficulty": "easy",
            "questions": [
                {
                    "prompt": "Which planet is known as the Red Planet?",
                    "options": ["Venus", "Mars", "Jupiter", "Mercury"],
                    "correct_index": 1,
                    "explanation": "Iron oxide dust gives Mars its rusty colour.",
                },
                {
                    "prompt": "What is Earth's only natural satellite?",
                    "options": ["Phobos", "The Moon", "Titan", "Europa"],
                    "correct_index": 1,
                    "explanation": "The Moon orbits Earth roughly every 27 days.",
                },
            ],
        }
    }}

    questions: list[QuestionIn] = Field(min_length=1, max_length=20)


class AnswerIn(BaseModel):
    question_id: str = Field(min_length=1, max_length=64)
    selected_option_id: str = Field(min_length=1, max_length=64)


class TTSRequest(BaseModel):
    text: TTSStr = Field(description="Text to read aloud. Up to 600 characters.")
    speed: float = Field(default=1.0, ge=0.5, le=2.0, description="Speech speed multiplier (0.5–2.0).")

    model_config = {"json_schema_extra": {
        "example": {
            "text": "Which planet is known as the Red Planet?",
            "speed": 1.0,
        }
    }}


# ----- responses ---------------------------------------------------------


class OptionOut(BaseModel):
    id: str
    text: str


class QuestionOut(BaseModel):
    id: str
    prompt: str
    options: list[OptionOut]


class QuestionWithAnswerOut(QuestionOut):
    correct_option_id: str
    explanation: str


class QuizSummaryOut(BaseModel):
    id: str
    title: str
    description: str
    category: str
    difficulty: Difficulty
    question_count: int
    created_at: str
    updated_at: str
    best_score: float | None = None
    attempt_count: int = 0


class QuizOut(QuizSummaryOut):
    questions: list[QuestionOut]


class QuizWithAnswersOut(QuizSummaryOut):
    questions: list[QuestionWithAnswerOut]


class AttemptStartedOut(BaseModel):
    id: str
    quiz_id: str
    quiz_title: str
    total_questions: int
    started_at: str
    status: Literal["in_progress"] = "in_progress"


class AttemptSummaryOut(BaseModel):
    id: str
    quiz_id: str | None
    quiz_title: str
    quiz_category: str | None = None
    quiz_difficulty: Difficulty | None = None
    total_questions: int
    correct_answers: int | None
    score_percent: float | None
    started_at: str
    completed_at: str | None
    duration_seconds: int | None
    status: Literal["in_progress", "completed"]
    quiz_exists: bool
    quiz_best_score: float | None = None


class AttemptAnswerOut(BaseModel):
    question_id: str
    position: int
    prompt: str
    options: list[OptionOut]
    selected_option_id: str
    correct_option_id: str
    is_correct: bool
    explanation: str
    answered_at: str


class AttemptDetailOut(AttemptSummaryOut):
    answers: list[AttemptAnswerOut]


class AnswerResultOut(BaseModel):
    question_id: str
    selected_option_id: str
    correct_option_id: str
    is_correct: bool
    explanation: str
    answered_count: int
    correct_count: int
    total_questions: int
    completed: bool
    attempt: AttemptSummaryOut | None = None


class StatsOut(BaseModel):
    quiz_count: int
    question_count: int
    completed_attempts: int
    total_answered: int
    total_correct: int
    correct_percent: float | None
    average_score: float | None
    best_score: float | None
    total_study_seconds: int
    recent_attempts: list[AttemptSummaryOut]


class TTSStatusOut(BaseModel):
    engine: str
    available: bool
    loaded: bool
    voice: str | None
    voice_label: str | None
    model: str | None
    sample_rate: int | None
    cache_files: int
    error: str | None = None


class HealthOut(BaseModel):
    status: Literal["ok"] = "ok"
    version: str
    quizzes: int
    questions: int
    tts: TTSStatusOut


class ApiIndexOut(BaseModel):
    name: str
    version: str
    description: str
    docs: str
    openapi: str
    endpoints: dict[str, str]


class VoiceOut(BaseModel):
    id: str
    name: str
    quality: str | None
    model: str
    sample_rate: int | None
    default: bool
    available: bool


class VoicesOut(BaseModel):
    voices: list[VoiceOut]
    default: str | None
    engine: str


class MessageOut(BaseModel):
    message: str