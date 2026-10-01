from datetime import datetime

from pydantic import BaseModel


class ParcelleCreate(BaseModel):
    nom: str
    latitude: float | None = None
    longitude: float | None = None
    superficie_ha: float | None = None
    region_id: int | None = None


class ParcelleUpdate(BaseModel):
    nom: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    superficie_ha: float | None = None
    region_id: int | None = None


class ParcelleOut(BaseModel):
    id: int
    nom: str
    latitude: float | None
    longitude: float | None
    superficie_ha: float | None
    region_id: int | None
    created_at: datetime

    class Config:
        from_attributes = True