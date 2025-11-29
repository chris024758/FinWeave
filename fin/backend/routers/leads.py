from typing import List, Optional, Dict

from fastapi import APIRouter
from pydantic import BaseModel

from ..services import google_maps, lead_scoring

router = APIRouter()


class LeadFindRequest(BaseModel):
    lat: float
    lon: float
    targetCategories: List[str]
    radiusKm: float = 5


class LeadResponse(BaseModel):
    name: str
    category: str
    distance_km: float
    rating: Optional[float]
    leadScore: float
    place_id: str
    address: Optional[str] = None
    email: Optional[str] = None
    lat: Optional[float] = None
    lon: Optional[float] = None


@router.post("/find", response_model=List[LeadResponse])
async def find_leads(payload: LeadFindRequest):
    leads: Dict[str, Dict] = {}
    for category in payload.targetCategories:
        places = await google_maps.nearby_search(
            payload.lat, payload.lon, category, payload.radiusKm
        )
        for place in places:
            distance = google_maps.haversine_distance_km(
                payload.lat, payload.lon, place.get("lat"), place.get("lon")
            )
            place["distance_km"] = round(distance, 2)
            place["leadScore"] = lead_scoring.lead_score(place)
            place["email"] = None
            leads[place["place_id"]] = place
    sorted_leads = sorted(leads.values(), key=lambda x: x.get("leadScore", 0), reverse=True)
    response = []
    for item in sorted_leads:
        response.append(
            LeadResponse(
                name=item.get("name", ""),
                category=item.get("category", ""),
                distance_km=item.get("distance_km", 0),
                rating=item.get("rating"),
                leadScore=item.get("leadScore", 0),
                place_id=item.get("place_id", ""),
                address=item.get("address"),
                email=item.get("email"),
                lat=item.get("lat"),
                lon=item.get("lon"),
            )
        )
    return response
