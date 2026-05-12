from __future__ import annotations

import statistics

import joblib
import pandas as pd

from app.ml.features import FEATURE_COLUMNS, MODEL_DIR, car_to_feature_dict, clamp
from app.ml.training.train_anomaly import train_anomaly_detector
from app.models.car_model import Car


MODEL_PATH = MODEL_DIR / "anomaly_detector.pkl"


def _load_model(db) -> dict:
    try:
        if MODEL_PATH.exists() and MODEL_PATH.stat().st_size > 0:
            return joblib.load(MODEL_PATH)
    except Exception:
        pass
    return train_anomaly_detector(db)


def _similar_cars(db, car: Car) -> list[Car]:
    cars = (
        db.query(Car)
        .filter(Car.id != car.id)
        .filter(Car.body_type == car.body_type)
        .filter(Car.fuel_type == car.fuel_type)
        .all()
    )
    if len(cars) >= 2:
        return cars
    return db.query(Car).filter(Car.id != car.id).filter(Car.body_type == car.body_type).all()


def analyze_car_anomaly(db, car: Car) -> dict:
    model = _load_model(db)
    row = pd.DataFrame([car_to_feature_dict(car)])[FEATURE_COLUMNS]
    decision_score = float(model["pipeline"].decision_function(row)[0])
    isolation_prediction = int(model["pipeline"].predict(row)[0])

    similar = _similar_cars(db, car)
    similar_prices = [float(item.price) for item in similar if item.price is not None]
    median_price = statistics.median(similar_prices) if similar_prices else float(car.price or 0)
    price_gap = float(car.price or 0) - median_price
    price_ratio = (float(car.price or 0) / median_price) if median_price > 0 else 1.0

    is_overpriced = price_ratio >= 1.18 and price_gap >= 1.5
    is_underpriced = price_ratio <= 0.82 and price_gap <= -1.5
    is_model_anomaly = isolation_prediction == -1 or decision_score < model["score_threshold"]
    severity_score = 0.0
    if is_model_anomaly:
        severity_score += 0.45
    severity_score += clamp(abs(price_ratio - 1.0), 0, 0.55)

    reasons: list[str] = []
    if is_overpriced:
        reasons.append(
            f"Price is {price_ratio:.2f}x the median of similar cars "
            f"(gap: Rs. {price_gap:.2f} lakhs)."
        )
    if is_underpriced:
        reasons.append(
            f"Price is below similar cars by about Rs. {abs(price_gap):.2f} lakhs."
        )
    if is_model_anomaly:
        reasons.append("Isolation Forest marked this specification mix as unusual.")
    if not reasons:
        reasons.append("Price and specifications look normal against similar cars.")

    return {
        "car_id": int(car.id),
        "car_name": car.name,
        "is_anomaly": bool(is_model_anomaly or is_overpriced or is_underpriced),
        "is_overpriced": bool(is_overpriced),
        "is_underpriced": bool(is_underpriced),
        "anomaly_score": round(decision_score, 4),
        "severity": round(clamp(severity_score, 0, 1), 3),
        "similar_median_price_lakhs": round(median_price, 2),
        "price_gap_lakhs": round(price_gap, 2),
        "reasons": reasons,
        "model": model["model_type"],
        "trained_at": model["trained_at"],
    }


def detect_car_anomaly(db, car_id: int) -> dict | None:
    car = db.query(Car).filter(Car.id == car_id).first()
    if not car:
        return None
    return analyze_car_anomaly(db, car)


def detect_all_anomalies(db) -> list[dict]:
    cars = db.query(Car).order_by(Car.id).all()
    results = [analyze_car_anomaly(db, car) for car in cars]
    return sorted(results, key=lambda item: item["severity"], reverse=True)
