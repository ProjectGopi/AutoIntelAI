from __future__ import annotations

import math
from types import SimpleNamespace

import joblib
import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity

from app.ml.features import FEATURE_COLUMNS, MODEL_DIR, car_to_feature_dict, clamp
from app.ml.inference.ownership import estimate_ownership_cost_for_car
from app.ml.inference.predict_price import predict_resale_for_car
from app.ml.training.train_recommender import train_recommender
from app.models.car_model import Car


MODEL_PATH = MODEL_DIR / "recommender.pkl"


def _load_model(db) -> dict:
    try:
        if MODEL_PATH.exists() and MODEL_PATH.stat().st_size > 0:
            return joblib.load(MODEL_PATH)
    except Exception:
        pass
    return train_recommender(db)


def _normalise(value: float, values: list[float], reverse: bool = False) -> float:
    values = [float(v) for v in values if v is not None and not math.isnan(float(v))]
    if not values:
        return 0.5
    low = min(values)
    high = max(values)
    if high == low:
        return 0.7
    score = (value - low) / (high - low)
    return 1 - score if reverse else score


def _matches(value: str | None, expected: str | None) -> bool:
    if not expected:
        return True
    return (value or "").strip().lower() == expected.strip().lower()


def _candidate_cars(cars: list[Car], request) -> tuple[list[Car], list[str]]:
    notes: list[str] = []
    budget = float(request.budget)
    candidates = [car for car in cars if car.price is not None and car.price <= budget]

    if not candidates:
        candidates = sorted(cars, key=lambda car: abs((car.price or 0) - budget))[:10]
        notes.append("No cars were strictly within budget, so close alternatives were included.")

    filters = [
        ("fuel_preference", "fuel_type"),
        ("body_type", "body_type"),
        ("transmission", "transmission"),
    ]

    for request_field, car_field in filters:
        expected = getattr(request, request_field, None)
        if not expected:
            continue
        filtered = [car for car in candidates if _matches(getattr(car, car_field, None), expected)]
        if filtered:
            candidates = filtered
        else:
            notes.append(f"Relaxed {request_field.replace('_', ' ')} because no exact matches fit.")

    min_seating = getattr(request, "min_seating_capacity", None)
    if min_seating:
        filtered = [
            car
            for car in candidates
            if (car.seating_capacity or 0) >= int(min_seating)
        ]
        if filtered:
            candidates = filtered
        else:
            notes.append("Relaxed seating requirement because no exact matches fit.")

    return candidates, notes


def _build_query_row(model: dict, request, cars: list[Car]) -> pd.DataFrame:
    medians = model["summary"]["numeric_medians"]
    modes = model["summary"]["categorical_modes"]
    row = {column: medians.get(column, 0.0) for column in FEATURE_COLUMNS}

    budget = float(request.budget)
    row["price"] = min(budget * 0.88, medians.get("price", budget))
    row["safety_rating"] = max(medians.get("safety_rating", 3.0), 4.0)
    row["resale_retention"] = max(medians.get("resale_retention", 0.62), 0.68)

    usage = (getattr(request, "usage", None) or "mixed").lower()
    if usage == "city":
        row["city_mileage"] = max(
            [car.city_mileage or 0 for car in cars] or [medians.get("city_mileage", 0)]
        )
    elif usage == "highway":
        row["highway_mileage"] = max(
            [car.highway_mileage or 0 for car in cars] or [medians.get("highway_mileage", 0)]
        )
    else:
        row["mileage"] = max([car.mileage or 0 for car in cars] or [medians.get("mileage", 0)])

    row["brand"] = modes.get("brand", "Unknown")
    row["fuel_type"] = getattr(request, "fuel_preference", None) or "__any__"
    row["body_type"] = getattr(request, "body_type", None) or "__any__"
    row["transmission"] = getattr(request, "transmission", None) or "__any__"
    if getattr(request, "min_seating_capacity", None):
        row["seating_capacity"] = int(request.min_seating_capacity)

    return pd.DataFrame([row])[FEATURE_COLUMNS]


def _business_score(car: Car, request, candidates: list[Car]) -> tuple[float, dict]:
    budget = max(float(request.budget), 1.0)
    price = float(car.price or 0)
    target_price = budget * 0.88
    price_score = clamp(1 - abs(price - target_price) / budget, 0, 1)

    usage = (getattr(request, "usage", None) or "mixed").lower()
    if usage == "city":
        mileage_value = float(car.city_mileage or 0)
        mileage_values = [float(candidate.city_mileage or 0) for candidate in candidates]
    elif usage == "highway":
        mileage_value = float(car.highway_mileage or 0)
        mileage_values = [float(candidate.highway_mileage or 0) for candidate in candidates]
    else:
        mileage_value = float(car.mileage or 0)
        mileage_values = [float(candidate.mileage or 0) for candidate in candidates]

    mileage_score = _normalise(mileage_value, mileage_values)
    if (car.fuel_type or "").lower() == "electric":
        mileage_score = max(mileage_score, 0.72)

    safety_score = clamp(float(car.safety_rating or 3.0) / 5, 0, 1)
    ownership_cost = estimate_ownership_cost_for_car(car, annual_km=12000, years=1)
    annual_cost = ownership_cost["annual_breakdown"][0]["total"]
    ownership_score = _normalise(
        annual_cost,
        [
            estimate_ownership_cost_for_car(candidate, annual_km=12000, years=1)[
                "annual_breakdown"
            ][0]["total"]
            for candidate in candidates
        ],
        reverse=True,
    )
    resale_retention = (car.resale_value_3yr or 0) / price if price else 0.62
    resale_score = clamp(resale_retention, 0, 1)

    active_checks = [
        (car.fuel_type, getattr(request, "fuel_preference", None)),
        (car.body_type, getattr(request, "body_type", None)),
        (car.transmission, getattr(request, "transmission", None)),
    ]
    active_checks = [(actual, expected) for actual, expected in active_checks if expected]
    if active_checks:
        preference_score = sum(
            _matches(actual, expected) for actual, expected in active_checks
        ) / len(active_checks)
    else:
        preference_score = 0.75

    priority = (getattr(request, "priority", None) or "").lower()
    weights = {
        "mileage": (0.18, 0.35, 0.12, 0.22, 0.13),
        "safety": (0.15, 0.18, 0.35, 0.15, 0.17),
        "ownership": (0.14, 0.2, 0.12, 0.36, 0.18),
        "value": (0.22, 0.18, 0.15, 0.2, 0.25),
    }.get(priority, (0.2, 0.24, 0.18, 0.2, 0.18))

    score = (
        weights[0] * price_score
        + weights[1] * mileage_score
        + weights[2] * safety_score
        + weights[3] * ownership_score
        + weights[4] * resale_score
    )
    score = 0.82 * score + 0.18 * preference_score
    return score, {
        "price_score": price_score,
        "mileage_score": mileage_score,
        "safety_score": safety_score,
        "ownership_score": ownership_score,
        "resale_score": resale_score,
        "annual_cost": annual_cost,
    }


def _reason_text(car: Car, request, score_parts: dict, rank: int) -> list[str]:
    reasons: list[str] = []
    if car.price is not None and car.price <= float(request.budget):
        reasons.append(f"Fits your budget at Rs. {car.price:.2f} lakhs.")
    if getattr(request, "body_type", None) and _matches(car.body_type, request.body_type):
        reasons.append(f"Matches your preferred {car.body_type} body style.")
    if getattr(request, "fuel_preference", None) and _matches(
        car.fuel_type, request.fuel_preference
    ):
        reasons.append(f"Uses your preferred {car.fuel_type} powertrain.")
    if getattr(request, "transmission", None) and _matches(car.transmission, request.transmission):
        reasons.append(f"Has {car.transmission} transmission.")

    usage = (getattr(request, "usage", None) or "mixed").lower()
    if usage == "city" and car.city_mileage:
        reasons.append(f"Strong city efficiency at {car.city_mileage:.1f} km/l.")
    elif usage == "highway" and car.highway_mileage:
        reasons.append(f"Strong highway efficiency at {car.highway_mileage:.1f} km/l.")
    elif car.mileage:
        reasons.append(f"Balanced mileage at {car.mileage:.1f} km/l.")

    if score_parts["safety_score"] >= 0.9:
        reasons.append("High safety score improves family suitability.")
    if score_parts["ownership_score"] >= 0.72:
        reasons.append("Lower estimated annual ownership cost than similar options.")
    if score_parts["resale_score"] >= 0.7:
        reasons.append("Healthy expected resale retention after three years.")

    if not reasons:
        reasons.append(f"Ranked #{rank} by the ML similarity and value score.")
    return reasons[:4]


def recommend_cars(db, request, limit: int = 10, prefiltered_cars: list[Car] = None) -> dict:
    model = _load_model(db)
    cars = prefiltered_cars if prefiltered_cars is not None else db.query(Car).order_by(Car.id).all()
    if not cars:
        return {
            "model": model["model_type"],
            "trained_at": model["trained_at"],
            "notes": ["No cars are available in the database."],
            "recommendations": [],
        }

    candidates, notes = _candidate_cars(cars, request)
    query_row = _build_query_row(model, request, candidates or cars)
    query_vector = model["preprocessor"].transform(query_row)
    query_cluster = int(model["kmeans"].predict(query_vector)[0])

    id_to_index = {car_id: index for index, car_id in enumerate(model["car_ids"])}
    results = []
    for car in candidates:
        index = id_to_index.get(int(car.id))
        if index is None:
            continue
        car_vector = model["feature_matrix"][index].reshape(1, -1)
        similarity = float(cosine_similarity(query_vector, car_vector)[0][0])
        similarity_score = clamp((similarity + 1) / 2, 0, 1)
        cluster = int(model["clusters"][index])
        cluster_score = 1.0 if cluster == query_cluster else 0.62
        business_score, score_parts = _business_score(car, request, candidates)

        total_score = (
            0.45 * similarity_score + 0.15 * cluster_score + 0.40 * business_score
        )
        predicted_resale = predict_resale_for_car(db, car, years_old=3)["predicted_value_lakhs"]

        results.append(
            {
                "car": car,
                "score": round(total_score * 100, 2),
                "cluster": cluster,
                "ml_similarity": round(similarity_score, 4),
                "estimated_annual_cost": round(score_parts["annual_cost"], 2),
                "predicted_resale_value_3yr": round(predicted_resale, 2),
                "reasons": [],
            }
        )

    results.sort(key=lambda item: item["score"], reverse=True)
    for rank, item in enumerate(results, start=1):
        _, score_parts = _business_score(item["car"], request, candidates)
        item["reasons"] = _reason_text(item["car"], request, score_parts, rank)

    return {
        "model": model["model_type"],
        "trained_at": model["trained_at"],
        "notes": notes,
        "recommendations": results[:limit],
    }


def recommendation_request_from_dict(data: dict):
    return SimpleNamespace(
        budget=float(data.get("budget") or 999),
        fuel_preference=data.get("fuel_preference"),
        body_type=data.get("body_type"),
        usage=data.get("usage"),
        transmission=data.get("transmission"),
        min_seating_capacity=data.get("min_seating_capacity"),
        priority=data.get("priority"),
    )
