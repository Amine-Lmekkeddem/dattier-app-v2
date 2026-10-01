from datetime import datetime

from pydantic import BaseModel, field_validator

from app.ml.inference import CLASS_NAMES


class FeedbackCreate(BaseModel):
    corrected_class: str
    comment: str | None = None

    @field_validator("corrected_class")
    @classmethod
    def validate_class(cls, value: str) -> str:
        if value not in CLASS_NAMES:
            raise ValueError(
                f"Classe invalide. Valeurs acceptées : {', '.join(CLASS_NAMES)}"
            )
        return value


class FeedbackOut(BaseModel):
    id: int
    prediction_id: int
    expert_id: int
    corrected_class: str
    comment: str | None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True