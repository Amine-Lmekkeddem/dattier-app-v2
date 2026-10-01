import enum
from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    Boolean,
    DateTime,
    ForeignKey,
    Enum as SAEnum,
)
from sqlalchemy.orm import relationship

from app.db.session import Base


class RoleEnum(str, enum.Enum):
    admin = "admin"
    agent = "agent"
    expert = "expert"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=True)
    role = Column(SAEnum(RoleEnum), default=RoleEnum.agent, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    region_id = Column(Integer, ForeignKey("regions.id"), nullable=True)
    region = relationship("Region", back_populates="users")

    predictions = relationship("Prediction", back_populates="user")


class Region(Base):
    __tablename__ = "regions"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String, unique=True, nullable=False)
    code = Column(String, unique=True, nullable=True)

    users = relationship("User", back_populates="region")
    parcelles = relationship("Parcelle", back_populates="region")


class Parcelle(Base):
    __tablename__ = "parcelles"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String, nullable=False)
    # Coordonnées simples pour l'instant (Float) ; passage à un type
    # géométrique PostGIS prévu au Sprint 5 pour les requêtes spatiales.
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    superficie_ha = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    owner = relationship("User")

    region_id = Column(Integer, ForeignKey("regions.id"), nullable=True)
    region = relationship("Region", back_populates="parcelles")

    predictions = relationship("Prediction", back_populates="parcelle")


class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    image_path = Column(String, nullable=False)
    predicted_class = Column(String, nullable=True)
    confidence = Column(Float, nullable=True)
    is_out_of_distribution = Column(Boolean, default=False)
    quality_ok = Column(Boolean, default=True)
    gradcam_path = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    user = relationship("User", back_populates="predictions")

    parcelle_id = Column(Integer, ForeignKey("parcelles.id"), nullable=True)
    parcelle = relationship("Parcelle", back_populates="predictions")

    feedback = relationship("ExpertFeedback", back_populates="prediction", uselist=False)


class ExpertFeedback(Base):
    """
    Correction d'un expert sur une prédiction — précieux pour un futur
    ré-entraînement du modèle. Une seule correction par prédiction
    (contrainte unique sur prediction_id) ; un expert peut la mettre à
    jour s'il change d'avis, mais pas en créer une deuxième.
    """

    __tablename__ = "expert_feedback"

    id = Column(Integer, primary_key=True, index=True)
    corrected_class = Column(String, nullable=False)
    comment = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    prediction_id = Column(Integer, ForeignKey("predictions.id"), unique=True, nullable=False)
    prediction = relationship("Prediction", back_populates="feedback")

    expert_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    expert = relationship("User")