"""
dashboard.py — Endpoints d'agrégation pour le dashboard analytique.

Vue globale (tous les agents confondus), réservée au rôle admin.
"""

from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, Query
from sqlalchemy import Date, cast, func
from sqlalchemy.orm import Session

from app.api.deps import get_current_admin_user
from app.db.models import Parcelle, Prediction, Region, User
from app.db.session import get_db
from app.schemas.dashboard import (
    DiseaseBreakdownOut,
    DiseaseCount,
    RegionBreakdownOut,
    RegionCount,
    RejectionCounts,
    TimelineOut,
    TimelinePoint,
)

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/by-disease", response_model=DiseaseBreakdownOut)
def get_disease_breakdown(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
):
    """
    Répartition des diagnostics réussis par classe, + compteurs de rejets
    (qualité insuffisante / hors-sujet), tous agents confondus.
    """
    rows = (
        db.query(Prediction.predicted_class, func.count(Prediction.id))
        .filter(Prediction.predicted_class.isnot(None))
        .group_by(Prediction.predicted_class)
        .order_by(func.count(Prediction.id).desc())
        .all()
    )
    by_disease = [DiseaseCount(predicted_class=name, count=count) for name, count in rows]

    quality_rejected_count = (
        db.query(func.count(Prediction.id))
        .filter(Prediction.quality_ok.is_(False))
        .scalar()
    )
    ood_rejected_count = (
        db.query(func.count(Prediction.id))
        .filter(Prediction.quality_ok.is_(True), Prediction.is_out_of_distribution.is_(True))
        .scalar()
    )
    total = db.query(func.count(Prediction.id)).scalar()

    return DiseaseBreakdownOut(
        by_disease=by_disease,
        rejections=RejectionCounts(
            quality_rejected=quality_rejected_count or 0,
            ood_rejected=ood_rejected_count or 0,
        ),
        total=total or 0,
    )


@router.get("/timeline", response_model=TimelineOut)
def get_timeline(
    days: int = Query(30, ge=1, le=365),
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
):
    """
    Nombre de diagnostics par jour sur les N derniers jours (tous statuts
    confondus), tous agents confondus. Ne renvoie que les jours ayant au
    moins un diagnostic (pas de remplissage à zéro des jours vides).
    """
    cutoff = datetime.utcnow() - timedelta(days=days)
    day_col = cast(Prediction.created_at, Date).label("day")

    rows = (
        db.query(day_col, func.count(Prediction.id))
        .filter(Prediction.created_at >= cutoff)
        .group_by(day_col)
        .order_by(day_col)
        .all()
    )
    points = [TimelinePoint(day=day, count=count) for day, count in rows]
    return TimelineOut(points=points)


@router.get("/by-region", response_model=RegionBreakdownOut)
def get_region_breakdown(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
):
    """
    Nombre de diagnostics par région (via parcelle -> région), tous
    statuts et tous agents confondus. Les diagnostics sans parcelle, ou
    dont la parcelle n'a pas de région assignée, sont regroupés sous
    "Sans région" plutôt que d'être silencieusement ignorés.
    """
    rows = (
        db.query(
            Region.id,
            Region.nom,
            func.count(Prediction.id),
            func.avg(Parcelle.latitude),
            func.avg(Parcelle.longitude),
        )
        .select_from(Prediction)
        .outerjoin(Parcelle, Prediction.parcelle_id == Parcelle.id)
        .outerjoin(Region, Parcelle.region_id == Region.id)
        .group_by(Region.id, Region.nom)
        .order_by(func.count(Prediction.id).desc())
        .all()
    )

    by_region = [
        RegionCount(
            region_id=region_id,
            region=region_nom or "Sans région",
            count=count,
            latitude=avg_lat,
            longitude=avg_lng,
        )
        for region_id, region_nom, count, avg_lat, avg_lng in rows
    ]
    total = sum(r.count for r in by_region)

    return RegionBreakdownOut(by_region=by_region, total=total)
