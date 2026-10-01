"""
regions.py — Référentiel des régions. La liste est accessible à tout
utilisateur connecté (pour choisir une région à la création d'une
parcelle) ; la création est réservée aux admins (donnée de référence,
pas de contenu utilisateur).
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_reviewer_user, get_current_user
from app.db.models import Region, User
from app.db.session import get_db
from app.schemas.region import RegionCreate, RegionOut

router = APIRouter(prefix="/regions", tags=["regions"])


@router.get("", response_model=list[RegionOut])
def list_regions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return db.query(Region).order_by(Region.nom).all()


@router.post("", response_model=RegionOut, status_code=status.HTTP_201_CREATED)
def create_region(
    payload: RegionCreate,
    current_user: User = Depends(get_current_reviewer_user),
    db: Session = Depends(get_db),
):
    existing = db.query(Region).filter(Region.nom == payload.nom).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Une région avec ce nom existe déjà.",
        )
    region = Region(nom=payload.nom, code=payload.code)
    db.add(region)
    db.commit()
    db.refresh(region)
    return region