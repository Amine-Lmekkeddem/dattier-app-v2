"""
parcelles.py — CRUD des parcelles. Chaque parcelle appartient à
l'utilisateur qui l'a créée (owner_id) ; toutes les opérations vérifient
cette propriété (404 plutôt que 403, cohérent avec predictions.py).
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.models import Parcelle, Prediction, Region, User
from app.db.session import get_db
from app.schemas.parcelle import ParcelleCreate, ParcelleOut, ParcelleUpdate

router = APIRouter(prefix="/parcelles", tags=["parcelles"])


def _get_owned_parcelle_or_404(parcelle_id: int, current_user: User, db: Session) -> Parcelle:
    parcelle = (
        db.query(Parcelle)
        .filter(Parcelle.id == parcelle_id, Parcelle.owner_id == current_user.id)
        .first()
    )
    if parcelle is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Parcelle introuvable.",
        )
    return parcelle


@router.get("", response_model=list[ParcelleOut])
def list_parcelles(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(Parcelle)
        .filter(Parcelle.owner_id == current_user.id)
        .order_by(Parcelle.created_at.desc())
        .all()
    )


@router.post("", response_model=ParcelleOut, status_code=status.HTTP_201_CREATED)
def create_parcelle(
    payload: ParcelleCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.region_id is not None:
        region = db.query(Region).filter(Region.id == payload.region_id).first()
        if region is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Région introuvable.",
            )

    parcelle = Parcelle(
        nom=payload.nom,
        latitude=payload.latitude,
        longitude=payload.longitude,
        superficie_ha=payload.superficie_ha,
        region_id=payload.region_id,
        owner_id=current_user.id,
    )
    db.add(parcelle)
    db.commit()
    db.refresh(parcelle)
    return parcelle


@router.get("/{parcelle_id}", response_model=ParcelleOut)
def get_parcelle(
    parcelle_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return _get_owned_parcelle_or_404(parcelle_id, current_user, db)


@router.patch("/{parcelle_id}", response_model=ParcelleOut)
def update_parcelle(
    parcelle_id: int,
    payload: ParcelleUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    parcelle = _get_owned_parcelle_or_404(parcelle_id, current_user, db)

    if payload.region_id is not None:
        region = db.query(Region).filter(Region.id == payload.region_id).first()
        if region is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Région introuvable.",
            )

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(parcelle, field, value)

    db.commit()
    db.refresh(parcelle)
    return parcelle


@router.delete("/{parcelle_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_parcelle(
    parcelle_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    parcelle = _get_owned_parcelle_or_404(parcelle_id, current_user, db)

    # On vérifie explicitement plutôt que de compter sur la contrainte de
    # clé étrangère : par défaut, l'ORM SQLAlchemy met parcelle_id à NULL
    # sur les prédictions liées AVANT le DELETE du parent, ce qui contourne
    # silencieusement la contrainte et ferait perdre le lien diagnostic <->
    # parcelle sans avertissement — inacceptable pour la traçabilité.
    linked_count = (
        db.query(func.count(Prediction.id))
        .filter(Prediction.parcelle_id == parcelle_id)
        .scalar()
    )
    if linked_count > 0:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Impossible de supprimer : des diagnostics sont liés à cette parcelle.",
        )

    db.delete(parcelle)
    db.commit()
    return None