import math
import random
from typing import List, Dict, Any

import httpx

from ..config import settings


# Basic category → Google Places types
CATEGORY_TYPE_MAP = {
    "hotel": ["lodging"],
    "spa": ["spa", "beauty_salon"],
    "retail shop": ["store", "shopping_mall"],
    "gift shop": ["store"],
    "restaurant": ["restaurant"],
    "cafe": ["cafe"],
}


def haversine_distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Compute great-circle distance in kilometers."""
    R = 6371
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lambda = math.radians(lon2 - lon1)
    a = (
        math.sin(d_phi / 2) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(d_lambda / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c


def map_category(category: str) -> List[str]:
    return CATEGORY_TYPE_MAP.get(category.lower(), [category.lower()])


async def nearby_search(
    lat: float, lon: float, category: str, radius_km: float
) -> List[Dict[str, Any]]:
    """Call Google Places Nearby Search; fall back to mock data without API key."""
    if not settings.google_maps_api_key:
        return _mock_places(lat, lon, category)

    url = "https://maps.googleapis.com/maps/api/place/nearbysearch/json"
    params = {
        "location": f"{lat},{lon}",
        "radius": int(radius_km * 1000),
        "type": map_category(category)[0],
        "key": settings.google_maps_api_key,
    }
    async with httpx.AsyncClient(timeout=10) as client:
        resp = await client.get(url, params=params)
        resp.raise_for_status()
        data = resp.json()
    results = []
    for place in data.get("results", []):
        geometry = place.get("geometry", {}).get("location", {})
        results.append(
            {
                "name": place.get("name"),
                "category": category,
                "address": place.get("vicinity"),
                "lat": geometry.get("lat"),
                "lon": geometry.get("lng"),
                "place_id": place.get("place_id"),
                "rating": place.get("rating"),
                "user_ratings_total": place.get("user_ratings_total"),
            }
        )
    return results


def _mock_places(lat: float, lon: float, category: str) -> List[Dict[str, Any]]:
    """Deterministic mock when API key missing."""
    random.seed(f"{lat}-{lon}-{category}")
    items = []
    for i in range(5):
        d_lat = lat + random.uniform(-0.02, 0.02)
        d_lon = lon + random.uniform(-0.02, 0.02)
        items.append(
            {
                "name": f"{category.title()} Lead {i+1}",
                "category": category,
                "address": "Mock Address",
                "lat": d_lat,
                "lon": d_lon,
                "place_id": f"mock-{category}-{i}",
                "rating": round(random.uniform(3.5, 5.0), 1),
                "user_ratings_total": random.randint(5, 200),
            }
        )
    return items
