from datetime import date

from pydantic import BaseModel


class DiseaseCount(BaseModel):
    predicted_class: str
    count: int


class RejectionCounts(BaseModel):
    quality_rejected: int
    ood_rejected: int


class DiseaseBreakdownOut(BaseModel):
    by_disease: list[DiseaseCount]
    rejections: RejectionCounts
    total: int


class TimelinePoint(BaseModel):
    day: date
    count: int


class TimelineOut(BaseModel):
    points: list[TimelinePoint]


class RegionCount(BaseModel):
    region_id: int | None
    region: str
    count: int
    # Moyenne des coordonnées des parcelles de la région (pas une colonne
    # figée) — None pour "Sans région", où aucune coordonnée n'existe.
    latitude: float | None = None
    longitude: float | None = None


class RegionBreakdownOut(BaseModel):
    by_region: list[RegionCount]
    total: int
    
# from datetime import date

# from pydantic import BaseModel


# class DiseaseCount(BaseModel):
#     predicted_class: str
#     count: int


# class RejectionCounts(BaseModel):
#     quality_rejected: int
#     ood_rejected: int


# class DiseaseBreakdownOut(BaseModel):
#     by_disease: list[DiseaseCount]
#     rejections: RejectionCounts
#     total: int


# class TimelinePoint(BaseModel):
#     day: date
#     count: int


# class TimelineOut(BaseModel):
#     points: list[TimelinePoint]


# class RegionCount(BaseModel):
#     region_id: int | None
#     region: str
#     count: int


# class RegionBreakdownOut(BaseModel):
#     by_region: list[RegionCount]
#     total: int
    