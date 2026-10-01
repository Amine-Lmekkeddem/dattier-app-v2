"""
feedback.py — Boucle de feedback expert : un expert (ou admin) corrige
la classe prédite par le modèle sur une prédiction, ce qui alimente un
futur jeu de données de ré-entraînement.

Contrairement aux endpoints de predictions.py, l'accès n'est PAS limité
au propriétaire de la prédiction : un expert doit pouvoir relire les
diagnostics de n'importe quel agent.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_reviewer_user, get_current_user
from app.db.models import ExpertFeedback, Prediction, RoleEnum, User
from app.db.session import get_db
from app.schemas.feedback import FeedbackCreate, FeedbackOut

router = APIRouter(tags=["feedback"])


def _get_prediction_or_404(prediction_id: int, db: Session) -> Prediction:
    prediction = db.query(Prediction).filter(Prediction.id == prediction_id).first()
    if prediction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prédiction introuvable.",
        )
    return prediction


@router.post("/predictions/{prediction_id}/feedback", response_model=FeedbackOut)
def submit_feedback(
    prediction_id: int,
    payload: FeedbackCreate,
    current_user: User = Depends(get_current_reviewer_user),
    db: Session = Depends(get_db),
):
    """
    Crée la correction si elle n'existe pas encore, ou la met à jour
    (upsert) — un expert peut réviser son avis, mais une seule
    correction "active" par prédiction (pas d'historique de versions
    pour l'instant).
    """
    _get_prediction_or_404(prediction_id, db)

    existing = (
        db.query(ExpertFeedback)
        .filter(ExpertFeedback.prediction_id == prediction_id)
        .first()
    )
    if existing:
        existing.corrected_class = payload.corrected_class
        existing.comment = payload.comment
        existing.expert_id = current_user.id
        db.commit()
        db.refresh(existing)
        return existing

    feedback = ExpertFeedback(
        prediction_id=prediction_id,
        expert_id=current_user.id,
        corrected_class=payload.corrected_class,
        comment=payload.comment,
    )
    db.add(feedback)
    db.commit()
    db.refresh(feedback)
    return feedback


@router.get("/predictions/{prediction_id}/feedback", response_model=FeedbackOut)
def get_feedback(
    prediction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Consultable par le propriétaire de la prédiction OU un expert/admin."""
    prediction = _get_prediction_or_404(prediction_id, db)

    is_owner = prediction.user_id == current_user.id
    is_reviewer = current_user.role in (RoleEnum.expert, RoleEnum.admin)
    if not (is_owner or is_reviewer):
        # Même code que "prédiction introuvable" : pas de fuite d'information.
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prédiction introuvable.",
        )

    feedback = (
        db.query(ExpertFeedback)
        .filter(ExpertFeedback.prediction_id == prediction_id)
        .first()
    )
    if feedback is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Aucune correction pour cette prédiction.",
        )
    return feedback


@router.get("/feedback", response_model=list[FeedbackOut])
def list_feedback(
    current_user: User = Depends(get_current_reviewer_user),
    db: Session = Depends(get_db),
):
    """Toutes les corrections, les plus récentes en premier — future base de ré-entraînement."""
    return db.query(ExpertFeedback).order_by(ExpertFeedback.created_at.desc()).all()