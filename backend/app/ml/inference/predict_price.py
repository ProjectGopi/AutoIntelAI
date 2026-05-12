from __future__ import annotations

import joblib
import pandas as pd

from app.ml.features import MODEL_DIR, car_to_feature_dict, clamp
from app.ml.training.train_price_model import PRICE_FEATURE_COLUMNS, train_price_model
from app.models.car_model import Car


MODEL_PATH = MODEL_DIR / "price_predictor.pkl"


def _load_model(db) -> dict:
    try:
        if MODEL_PATH.exists() and MODEL_PATH.stat().st_size > 0:
            return joblib.load(MODEL_PATH)
    except Exception:
        pass
    return train_price_model(db)


def predict_resale_for_car(db, car: Car, years_old: int) -> dict:
    years_old = int(clamp(float(years_old), 1, 10))
    model = _load_model(db)
    row = car_to_feature_dict(car)
    row["years_ahead"] = years_old
    df = pd.DataFrame([row])[PRICE_FEATURE_COLUMNS]
    predicted = float(model["pipeline"].predict(df)[0])
    current_price = float(car.price or 0)
    predicted = clamp(predicted, 0.0, current_price if current_price > 0 else predicted)
    depreciation = current_price - predicted
    depreciation_percent = (depreciation / current_price * 100) if current_price else 0.0

    return {
        "car_id": int(car.id),
        "car_name": car.name,
        "years_old": years_old,
        "current_price_lakhs": round(current_price, 2),
        "predicted_value_lakhs": round(predicted, 2),
        "depreciation_lakhs": round(depreciation, 2),
        "depreciation_percent": round(depreciation_percent, 2),
        "model": model["model_type"],
        "trained_at": model["trained_at"],
        "metrics": model.get("metrics", {}),
    }


def predict_resale_value(db, car_id: int, years_old: int) -> dict | None:
    car = db.query(Car).filter(Car.id == car_id).first()
    if not car:
        return None
    return predict_resale_for_car(db, car, years_old)
