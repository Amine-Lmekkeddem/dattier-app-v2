from fastapi import FastAPI, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.v1 import auth, predictions, dashboard, regions, parcelles, users, feedback

from app.core.config import settings
from app.db.session import get_db

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title=settings.PROJECT_NAME)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix=settings.API_V1_PREFIX)
app.include_router(predictions.router, prefix=settings.API_V1_PREFIX)
app.include_router(dashboard.router, prefix=settings.API_V1_PREFIX)
app.include_router(regions.router, prefix=settings.API_V1_PREFIX)
app.include_router(parcelles.router, prefix=settings.API_V1_PREFIX)
app.include_router(users.router, prefix=settings.API_V1_PREFIX)
app.include_router(feedback.router, prefix=settings.API_V1_PREFIX)

@app.get("/")
def root():
    return {"message": "Dattier Disease Detection API — Sprint 0 OK"}


@app.get("/health")
def health(db: Session = Depends(get_db)):
    """
    Vérifie que l'API répond ET que la connexion à Postgres fonctionne
    réellement (pas juste que le conteneur FastAPI tourne).
    """
    db.execute(text("SELECT 1"))
    return {"api": "ok", "database": "ok"}
