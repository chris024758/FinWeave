from typing import Dict


def rating_score(rating: float | None) -> float:
    if rating is None:
        return 5.0
    return max(0.0, min(10.0, (rating / 5.0) * 10))


def proximity_score(distance_km: float) -> float:
    if distance_km < 1:
        return 10
    if distance_km < 3:
        return 8
    if distance_km < 5:
        return 6
    if distance_km < 10:
        return 4
    return 2


def relevance_score(target_category: str, place_category: str) -> float:
    t = target_category.lower()
    p = place_category.lower()
    if t == p:
        return 10
    if t in p or p in t:
        return 7
    return 5


def lead_score(place: Dict) -> float:
    r_score = rating_score(place.get("rating"))
    p_score = proximity_score(place.get("distance_km", 0))
    rel_score = relevance_score(place.get("category", ""), place.get("category", ""))
    return round((0.4 * r_score) + (0.3 * p_score) + (0.3 * rel_score), 2)
