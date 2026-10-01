"""
users.py — Gestion des comptes, réservée aux admins.

PATCH /users/{id}/password permet à un admin de réinitialiser le mot
de passe d'un utilisateur qui l'a oublié (pas de service d'email
configuré — le nouveau mot de passe est à communiquer à l'agent
directement). Pour le cas où le SEUL admin oublie son propre mot de
passe, voir le script CLI app/scripts/reset_password.py, qui contourne
complètement l'authentification web (accès serveur requis).
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_admin_user
from app.core.security import get_password_hash
from app.db.models import User
from app.db.session import get_db
from app.schemas.user import UserOut, UserPasswordReset, UserRoleUpdate

router = APIRouter(prefix="/users", tags=["users"])


@router.get("", response_model=list[UserOut])
def list_users(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
):
    return db.query(User).order_by(User.email).all()


@router.patch("/{user_id}/role", response_model=UserOut)
def update_user_role(
    user_id: int,
    payload: UserRoleUpdate,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
):
    if user_id == current_user.id and payload.role != current_user.role:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tu ne peux pas modifier ton propre rôle (risque de te retirer tes droits admin par erreur).",
        )

    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Utilisateur introuvable.",
        )

    user.role = payload.role
    db.commit()
    db.refresh(user)
    return user


@router.patch("/{user_id}/password", response_model=UserOut)
def reset_user_password(
    user_id: int,
    payload: UserPasswordReset,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
):
    """
    Réinitialise le mot de passe d'un utilisateur qui l'a oublié. Le
    nouveau mot de passe est choisi par l'admin et doit être communiqué
    à l'agent hors de l'application (pas d'email configuré).
    """
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Utilisateur introuvable.",
        )

    user.hashed_password = get_password_hash(payload.new_password)
    db.commit()
    db.refresh(user)
    return user