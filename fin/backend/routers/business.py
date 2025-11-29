from typing import List, Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..models import Business

router = APIRouter()


class BusinessPayload(BaseModel):
    businessName: str
    category: Optional[str] = None
    lat: Optional[float] = None
    lon: Optional[float] = None
    targetCategories: List[str] = []
    radiusKm: float = settings.default_radius_km


class BusinessResponse(BusinessPayload):
    id: int

    class Config:
        orm_mode = True


def _get_or_create(db: Session) -> Business:
    instance = db.query(Business).filter(Business.id == 1).first()
    if not instance:
        instance = Business(id=1, business_name="My Business", radius_km=settings.default_radius_km)
        db.add(instance)
        db.commit()
        db.refresh(instance)
    return instance


@router.get("/me", response_model=BusinessResponse)
def get_me(db: Session = Depends(get_db)):
    biz = _get_or_create(db)
    return BusinessResponse(
        id=biz.id,
        businessName=biz.business_name,
        category=biz.category,
        lat=biz.latitude,
        lon=biz.longitude,
        targetCategories=biz.target_categories or [],
        radiusKm=biz.radius_km,
    )


@router.put("/me", response_model=BusinessResponse)
def update_me(payload: BusinessPayload, db: Session = Depends(get_db)):
    biz = _get_or_create(db)
    biz.business_name = payload.businessName
    biz.category = payload.category
    biz.latitude = payload.lat
    biz.longitude = payload.lon
    biz.target_categories = payload.targetCategories
    biz.radius_km = payload.radiusKm or settings.default_radius_km
    db.add(biz)
    db.commit()
    db.refresh(biz)
    return BusinessResponse(
        id=biz.id,
        businessName=biz.business_name,
        category=biz.category,
        lat=biz.latitude,
        lon=biz.longitude,
        targetCategories=biz.target_categories or [],
        radiusKm=biz.radius_km,
    )
