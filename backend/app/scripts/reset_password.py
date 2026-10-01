"""
reset_password.py — Réinitialise le mot de passe d'un utilisateur
directement en base, sans passer par l'API web ni l'authentification.

À utiliser uniquement en dernier recours : le seul admin a oublié son
mot de passe et personne d'autre ne peut le réinitialiser depuis l'app.
Nécessite un accès au serveur/conteneur (docker compose exec).

Usage :
    docker compose exec backend python -m app.scripts.reset_password \
        admin@example.com "NouveauMotDePasse123"
"""

import sys

from app.core.security import get_password_hash
from app.db.models import User
from app.db.session import SessionLocal


def main():
    if len(sys.argv) != 3:
        print("Usage : python -m app.scripts.reset_password <email> <nouveau_mot_de_passe>")
        sys.exit(1)

    email, new_password = sys.argv[1], sys.argv[2]

    if len(new_password) < 8:
        print("Erreur : le mot de passe doit contenir au moins 8 caractères.")
        sys.exit(1)

    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == email).first()
        if user is None:
            print(f"Erreur : aucun utilisateur avec l'email '{email}'.")
            sys.exit(1)

        user.hashed_password = get_password_hash(new_password)
        db.commit()
        print(f"OK : mot de passe réinitialisé pour {email} (rôle actuel : {user.role.value}).")
    finally:
        db.close()


if __name__ == "__main__":
    main()