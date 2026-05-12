from sqlalchemy.orm import Session
from app.models.car_model import Car
from app.ml.inference.recommend import recommend_cars, recommendation_request_from_dict
from app.ml.nlp.query_parser import parse_search_query


def search_cars(db: Session, query: str):
    """
    Natural-language aware search.
    Extracts budget/body/fuel/usage intent first, then falls back to keyword matching.
    """
    parsed = parse_search_query(query)
    if any(
        parsed.get(key)
        for key in [
            "budget",
            "body_type",
            "fuel_preference",
            "transmission",
            "usage",
            "priority",
            "min_seating_capacity",
        ]
    ):
        max_price = db.query(Car.price).order_by(Car.price.desc()).first()
        budget = parsed.get("budget") or (max_price[0] if max_price else 999)
        request = recommendation_request_from_dict({**parsed, "budget": budget})
        recommendations = recommend_cars(db, request)
        return [item["car"] for item in recommendations["recommendations"]]

    search_term = f"%{query}%"
    results = db.query(Car).filter(
        (Car.name.ilike(search_term))
        | (Car.brand.ilike(search_term))
        | (Car.body_type.ilike(search_term))
        | (Car.fuel_type.ilike(search_term))
        | (Car.description.ilike(search_term))
    ).all()
    return results


def intelligent_search_cars(db: Session, query: str) -> dict:
    parsed = parse_search_query(query)
    
    has_intent = any(
        parsed.get(key)
        for key in [
            "budget",
            "body_type",
            "fuel_preference",
            "transmission",
            "usage",
            "priority",
            "min_seating_capacity",
        ]
    )

    max_price = db.query(Car.price).order_by(Car.price.desc()).first()
    budget = parsed.get("budget") or (max_price[0] if max_price else 999)
    request = recommendation_request_from_dict({**parsed, "budget": budget})

    if has_intent:
        ranked = recommend_cars(db, request)
        notes = ranked["notes"]
    else:
        # Fallback to standard DB search if no specific AI parameters were parsed
        search_term = f"%{query}%"
        filtered_cars = db.query(Car).filter(
            (Car.name.ilike(search_term))
            | (Car.brand.ilike(search_term))
            | (Car.body_type.ilike(search_term))
            | (Car.fuel_type.ilike(search_term))
            | (Car.description.ilike(search_term))
        ).all()
        
        # Pass the exact keyword matches to the recommender to score and rank them
        ranked = recommend_cars(db, request, prefiltered_cars=filtered_cars)
        notes = ["Showing exact matches for your keyword search."]

    return {
        "parsed_intent": parsed,
        "model": ranked["model"],
        "trained_at": ranked["trained_at"],
        "notes": notes,
        "results": ranked["recommendations"],
    }
