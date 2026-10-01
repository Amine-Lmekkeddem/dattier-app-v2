from pydantic import BaseModel


class RegionCreate(BaseModel):
    nom: str
    code: str | None = None


class RegionOut(BaseModel):
    id: int
    nom: str
    code: str | None

    class Config:
        from_attributes = True