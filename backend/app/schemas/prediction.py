from datetime import datetime

from pydantic import BaseModel


class PredictionOut(BaseModel):
    """
    Réponse renvoyée après un diagnostic. `stage` indique où le pipeline
    s'est arrêté ("quality_rejected", "ood_rejected", ou "success") —
    utile pour que le frontend affiche le bon message, même quand
    predicted_class/confidence sont vides (image rejetée).
    """

    id: int
    stage: str
    predicted_class: str | None = None
    confidence: float | None = None
    quality_ok: bool
    is_out_of_distribution: bool
    quality_issues: list[str] = []
    image_path: str
    gradcam_path: str | None = None
    created_at: datetime

    class Config:
        from_attributes = True


class PredictionReviewOut(BaseModel):
    """Vue étendue pour la file de relecture expert (across tous les agents)."""

    id: int
    predicted_class: str | None
    confidence: float | None
    agent_email: str
    has_feedback: bool
    corrected_class: str | None = None
    created_at: datetime

    class Config:
        from_attributes = True
        
# from datetime import datetime

# from pydantic import BaseModel


# class PredictionOut(BaseModel):
#     """
#     Réponse renvoyée après un diagnostic. `stage` indique où le pipeline
#     s'est arrêté ("quality_rejected", "ood_rejected", ou "success") —
#     utile pour que le frontend affiche le bon message, même quand
#     predicted_class/confidence sont vides (image rejetée).
#     """

#     id: int
#     stage: str
#     predicted_class: str | None = None
#     confidence: float | None = None
#     quality_ok: bool
#     is_out_of_distribution: bool
#     quality_issues: list[str] = []
#     image_path: str
#     gradcam_path: str | None = None
#     created_at: datetime

#     class Config:
#         from_attributes = True