"""
predictions.py — Endpoint de diagnostic : upload d'une image, exécution
du pipeline complet (qualité -> OOD -> classification calibrée -> Grad-CAM),
et sauvegarde du résultat en base.
"""

import csv
import io
from datetime import date, timedelta
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from fastapi.responses import FileResponse, StreamingResponse
from PIL import Image
from sqlalchemy.orm import Session

from app.api.deps import get_current_reviewer_user, get_current_user
from app.db.models import ExpertFeedback, Parcelle, Prediction, RoleEnum, User
from app.db.session import get_db
from app.ml.inference import get_inference_engine
from app.schemas.prediction import PredictionOut, PredictionReviewOut
from app.services.storage import save_prediction_images

router = APIRouter(prefix="/predictions", tags=["predictions"])


def _derive_stage(prediction: Prediction) -> str:
    if not prediction.quality_ok:
        return "quality_rejected"
    if prediction.is_out_of_distribution:
        return "ood_rejected"
    return "success"


def _to_prediction_out(prediction: Prediction, quality_issues: list[str] | None = None) -> PredictionOut:
    return PredictionOut(
        id=prediction.id,
        stage=_derive_stage(prediction),
        predicted_class=prediction.predicted_class,
        confidence=prediction.confidence,
        quality_ok=prediction.quality_ok,
        is_out_of_distribution=prediction.is_out_of_distribution,
        quality_issues=quality_issues or [],
        image_path=prediction.image_path,
        gradcam_path=prediction.gradcam_path,
        created_at=prediction.created_at,
    )


def _get_owned_prediction_or_404(prediction_id: int, current_user: User, db: Session) -> Prediction:
    prediction = (
        db.query(Prediction)
        .filter(Prediction.id == prediction_id, Prediction.user_id == current_user.id)
        .first()
    )
    if prediction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prédiction introuvable.",
        )
    return prediction


def _get_prediction_for_viewing_or_404(prediction_id: int, current_user: User, db: Session) -> Prediction:
    if current_user.role in (RoleEnum.expert, RoleEnum.admin):
        prediction = db.query(Prediction).filter(Prediction.id == prediction_id).first()
    else:
        prediction = (
            db.query(Prediction)
            .filter(Prediction.id == prediction_id, Prediction.user_id == current_user.id)
            .first()
        )
    if prediction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prédiction introuvable.",
        )
    return prediction


def _apply_history_filters(query, predicted_class, stage, start_date, end_date):
    """Filtres partagés entre la liste paginée et l'export CSV."""
    if predicted_class:
        query = query.filter(Prediction.predicted_class == predicted_class)

    if stage == "success":
        query = query.filter(
            Prediction.quality_ok.is_(True), Prediction.is_out_of_distribution.is_(False)
        )
    elif stage == "quality_rejected":
        query = query.filter(Prediction.quality_ok.is_(False))
    elif stage == "ood_rejected":
        query = query.filter(
            Prediction.quality_ok.is_(True), Prediction.is_out_of_distribution.is_(True)
        )

    if start_date:
        query = query.filter(Prediction.created_at >= start_date)
    if end_date:
        # end_date inclusif : on va jusqu'à la fin de cette journée
        query = query.filter(Prediction.created_at < end_date + timedelta(days=1))

    return query


@router.post("", response_model=PredictionOut, status_code=status.HTTP_201_CREATED)
def create_prediction(
    file: UploadFile = File(...),
    parcelle_id: str | None = Form(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    parcelle_id_int: int | None = None
    if parcelle_id not in (None, ""):
        try:
            parcelle_id_int = int(parcelle_id)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="parcelle_id doit être un nombre entier, ou vide.",
            )

    if parcelle_id_int is not None:
        parcelle = (
            db.query(Parcelle)
            .filter(Parcelle.id == parcelle_id_int, Parcelle.owner_id == current_user.id)
            .first()
        )
        if parcelle is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Parcelle {parcelle_id_int} introuvable.",
            )

    contents = file.file.read()
    try:
        pil_image = Image.open(io.BytesIO(contents)).convert("RGB")
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Fichier image invalide ou corrompu.",
        )

    engine = get_inference_engine()
    result = engine.run(pil_image)

    image_path, gradcam_path = save_prediction_images(
        pil_image, result.get("gradcam_overlay")
    )

    prediction = Prediction(
        image_path=image_path,
        predicted_class=result.get("predicted_class"),
        confidence=result.get("confidence"),
        is_out_of_distribution=(result["stage"] == "ood_rejected"),
        quality_ok=(result["stage"] != "quality_rejected"),
        gradcam_path=gradcam_path,
        user_id=current_user.id,
        parcelle_id=parcelle_id_int,
    )
    db.add(prediction)
    db.commit()
    db.refresh(prediction)

    return _to_prediction_out(prediction, quality_issues=result.get("quality_issues", []))


@router.get("", response_model=list[PredictionOut])
def list_predictions(
    skip: int = 0,
    limit: int = 20,
    predicted_class: str | None = Query(None),
    stage: str | None = Query(None, pattern="^(success|quality_rejected|ood_rejected)$"),
    start_date: date | None = Query(None),
    end_date: date | None = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Prediction).filter(Prediction.user_id == current_user.id)
    query = _apply_history_filters(query, predicted_class, stage, start_date, end_date)

    predictions = (
        query.order_by(Prediction.created_at.desc()).offset(skip).limit(limit).all()
    )
    return [_to_prediction_out(p) for p in predictions]


@router.get("/review", response_model=list[PredictionReviewOut])
def list_predictions_for_review(
    skip: int = 0,
    limit: int = 20,
    only_pending: bool = False,
    current_user: User = Depends(get_current_reviewer_user),
    db: Session = Depends(get_db),
):
    query = (
        db.query(Prediction)
        .join(User, Prediction.user_id == User.id)
        .outerjoin(ExpertFeedback, ExpertFeedback.prediction_id == Prediction.id)
        .filter(Prediction.quality_ok.is_(True), Prediction.is_out_of_distribution.is_(False))
    )
    if only_pending:
        query = query.filter(ExpertFeedback.id.is_(None))

    rows = (
        query.add_columns(User.email, ExpertFeedback.corrected_class)
        .order_by(Prediction.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return [
        PredictionReviewOut(
            id=prediction.id,
            predicted_class=prediction.predicted_class,
            confidence=prediction.confidence,
            agent_email=agent_email,
            has_feedback=corrected_class is not None,
            corrected_class=corrected_class,
            created_at=prediction.created_at,
        )
        for prediction, agent_email, corrected_class in rows
    ]


@router.get("/export")
def export_predictions_csv(
    predicted_class: str | None = Query(None),
    stage: str | None = Query(None, pattern="^(success|quality_rejected|ood_rejected)$"),
    start_date: date | None = Query(None),
    end_date: date | None = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Exporte l'historique personnel (filtré) au format CSV — pas paginé."""
    query = db.query(Prediction).filter(Prediction.user_id == current_user.id)
    query = _apply_history_filters(query, predicted_class, stage, start_date, end_date)
    predictions = query.order_by(Prediction.created_at.desc()).all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["id", "date", "classe_predite", "confiance", "statut", "parcelle_id"])
    for p in predictions:
        writer.writerow([
            p.id,
            p.created_at.isoformat(),
            p.predicted_class or "",
            f"{p.confidence:.3f}" if p.confidence is not None else "",
            _derive_stage(p),
            p.parcelle_id if p.parcelle_id is not None else "",
        ])

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=historique_diagnostics.csv"},
    )


@router.get("/{prediction_id}", response_model=PredictionOut)
def get_prediction(
    prediction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    prediction = _get_owned_prediction_or_404(prediction_id, current_user, db)
    return _to_prediction_out(prediction)


@router.get("/{prediction_id}/image")
def get_prediction_image(
    prediction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Sert l'image originale uploadée — propriétaire, ou expert/admin en relecture."""
    prediction = _get_prediction_for_viewing_or_404(prediction_id, current_user, db)
    if not Path(prediction.image_path).exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Fichier image introuvable sur le serveur.",
        )
    return FileResponse(prediction.image_path, media_type="image/jpeg")


@router.get("/{prediction_id}/gradcam")
def get_prediction_gradcam(
    prediction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Sert l'overlay Grad-CAM — propriétaire, ou expert/admin en relecture,
    et seulement si le diagnostic a réussi (pas de Grad-CAM sinon).
    """
    prediction = _get_prediction_for_viewing_or_404(prediction_id, current_user, db)
    if prediction.gradcam_path is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pas de Grad-CAM pour cette prédiction (image rejetée).",
        )
    if not Path(prediction.gradcam_path).exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Fichier Grad-CAM introuvable sur le serveur.",
        )
    return FileResponse(prediction.gradcam_path, media_type="image/jpeg")

