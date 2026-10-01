# Dattier Disease Detection — App complète

Application de gestion des diagnostics de maladies du palmier dattier
(base de données, dashboard, login), construite en s'appuyant sur le
modèle ResNet18 déjà entraîné dans le projet de stage.

## Sprint 0 — ce qui est en place

- `docker-compose.yml` : Postgres+PostGIS + backend FastAPI (léger, adapté à 8 Go de RAM)
- Backend FastAPI minimal avec un endpoint `/health` qui vérifie la vraie connexion DB
- Structure de dossiers prête à accueillir les sprints suivants (modèles DB, auth, inférence ML)

## Démarrer

1. Copier le fichier d'environnement :
   ```bash
   cp .env.example .env
   ```
   (tu peux laisser les valeurs par défaut pour le développement local)

2. Copier tes 4 artefacts de modèle dans `backend/app/ml/artifacts/`
   (voir le README dans ce dossier — pas obligatoire pour le Sprint 0,
   nécessaire à partir du Sprint 2)

3. Lancer :
   ```bash
   docker compose up --build
   ```

4. Vérifier que tout fonctionne :
   - http://localhost:8000/ → message de bienvenue
   - http://localhost:8000/health → `{"api": "ok", "database": "ok"}`
   - http://localhost:8000/docs → documentation Swagger auto-générée

Si `/health` répond `"database": "ok"`, le Sprint 0 est validé : l'API
et Postgres communiquent correctement à l'intérieur de Docker.

## Arrêter proprement

```bash
docker compose down          # arrête les conteneurs, garde les données
docker compose down -v       # arrête ET supprime les données Postgres (reset complet)
```

## Sprint 1 — Base de données & authentification

Ajouté : modèles SQLAlchemy (`User`, `Region`, `Parcelle`, `Prediction`),
migrations Alembic, endpoints d'authentification JWT (`/register`, `/login`, `/me`).

### 1. Générer une vraie clé secrète pour le JWT

```bash
python3 -c "import secrets; print(secrets.token_hex(32))"
```
Colle le résultat dans `.env` à la place de `SECRET_KEY`.

### 2. Relancer les conteneurs (pour installer les nouvelles dépendances)

```bash
docker compose up --build
```

### 3. Créer et appliquer la première migration

Dans un **autre terminal**, pendant que les conteneurs tournent :

```bash
docker compose exec backend alembic revision --autogenerate -m "create initial tables"
docker compose exec backend alembic upgrade head
```

La première commande génère le fichier de migration dans
`backend/alembic/versions/` (à committer dans git). La seconde crée
réellement les tables dans Postgres.

### 4. Tester l'authentification

Via `http://localhost:8000/docs` (Swagger), ou en ligne de commande :

```bash
# Créer un compte
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"motdepasse123","full_name":"Test User"}'

# Se connecter (récupère un token JWT)
curl -X POST http://localhost:8000/api/v1/auth/login \
  -F "username=test@example.com" \
  -F "password=motdepasse123"

# Utiliser le token pour accéder à une route protégée
curl http://localhost:8000/api/v1/auth/me \
  -H "Authorization: Bearer <TOKEN_RECU_CI-DESSUS>"
```

Si `/auth/me` te renvoie bien tes infos utilisateur, le Sprint 1 est validé.

## Sprint 2 — Endpoint d'inférence

### Étape 2.1 — Fichiers à fusionner dans ton projet local

Remplace/ajoute ces fichiers dans ton projet `dattier-app/` existant
(tes 4 artefacts + ton visualization.py déjà en place ne bougent pas) :

- backend/app/ml/ood_detection.py       (NOUVEAU)
- backend/app/ml/image_quality.py       (NOUVEAU)
- backend/app/ml/calibration.py         (NOUVEAU)
- backend/app/ml/transfer_learning.py   (NOUVEAU)
- backend/app/ml/preprocessing.py       (NOUVEAU)
- backend/app/ml/visualization.py       (REMPLACE ta version — version allégée
  sans matplotlib, voir la docstring en haut du fichier pour le détail)
- backend/app/ml/inference.py           (NOUVEAU — le moteur d'inférence)
- backend/requirements.txt              (REMPLACE — ajoute numpy/pillow/opencv)
- backend/Dockerfile                    (REMPLACE — ajoute torch CPU-only)
- docker-compose.yml                    (REMPLACE — RAM backend 1G -> 2G)

#### Tester cette étape

```bash
docker compose up --build
```

Ça va prendre plus de temps que d'habitude (installation de PyTorch).
Une fois démarré, teste que l'API se charge toujours normalement :

```bash
curl http://localhost:8000/health
```

Puis vérifie que le moteur d'inférence charge bien tes VRAIS artefacts,
en exécutant ceci dans le conteneur :

```bash
docker compose exec backend python3 -c "
from app.ml.inference import get_inference_engine
engine = get_inference_engine()
print('Modèle chargé avec succès')
print('Classes :', engine.__class__.__module__)
"
```

Si tu vois "Modèle chargé avec succès" sans erreur, l'étape 2.1 est
validée : tes 4 vrais artefacts se chargent correctement dans l'API.

### Étape 2.2 — 

L'endpoint `POST /api/v1/predictions` qui reçoit une image uploadée,
appelle `engine.run()`, sauvegarde l'image + le Grad-CAM sur disque,
et enregistre le résultat dans la table `predictions`.
