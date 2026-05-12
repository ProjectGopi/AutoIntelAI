from __future__ import annotations

from datetime import datetime, timezone

import joblib
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline

from app.core.database import SessionLocal
from app.ml.features import (
    CATEGORICAL_FEATURES,
    FEATURE_COLUMNS,
    MODEL_DIR,
    NUMERIC_FEATURES,
    build_preprocessor,
    car_to_feature_dict,
    clamp,
)
from app.models.car_model import Car


MODEL_PATH = MODEL_DIR / "price_predictor.pkl"
PRICE_FEATURE_COLUMNS = FEATURE_COLUMNS + ["years_ahead"]
PRICE_NUMERIC_FEATURES = NUMERIC_FEATURES + ["years_ahead"]


def _synthetic_depreciation_rows(cars: list[Car]) -> tuple[pd.DataFrame, list[float]]:
    rows: list[dict] = []
    targets: list[float] = []

    for car in cars:
        base = car_to_feature_dict(car)
        price = float(base["price"])
        if price <= 0:
            continue

        observed_retention = base["resale_retention"]
        retention_3yr = clamp(observed_retention or 0.62, 0.42, 0.88)

        for years in range(1, 8):
            row = dict(base)
            row["years_ahead"] = years
            rows.append(row)

            retention = retention_3yr ** (years / 3)
            age_penalty = 1 - min(years, 10) * 0.012
            safety_bonus = 1 + ((base["safety_rating"] - 3.0) * 0.015)
            predicted = price * retention * age_penalty * safety_bonus
            targets.append(round(clamp(predicted, price * 0.15, price * 0.95), 3))

    return pd.DataFrame(rows), targets


def train_price_model(db=None) -> dict:
    owns_session = db is None
    db = db or SessionLocal()
    try:
        cars = db.query(Car).order_by(Car.id).all()
        if len(cars) < 2:
            raise ValueError("At least 2 cars are required to train the price model.")

        df, targets = _synthetic_depreciation_rows(cars)
        preprocessor = build_preprocessor(PRICE_NUMERIC_FEATURES, CATEGORICAL_FEATURES)
        model = Pipeline(
            steps=[
                ("preprocessor", preprocessor),
                (
                    "regressor",
                    RandomForestRegressor(
                        n_estimators=250,
                        min_samples_leaf=2,
                        random_state=42,
                    ),
                ),
            ]
        )

        X = df[PRICE_FEATURE_COLUMNS]
        y = targets
        metrics = {}

        if len(df) >= 10:
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.25, random_state=42
            )
            model.fit(X_train, y_train)
            predictions = model.predict(X_test)
            metrics = {
                "mae_lakhs": float(mean_absolute_error(y_test, predictions)),
                "r2": float(r2_score(y_test, predictions)),
                "training_rows": int(len(df)),
            }
        else:
            model.fit(X, y)
            metrics = {"mae_lakhs": None, "r2": None, "training_rows": int(len(df))}

        model.fit(X, y)
        artifact = {
            "model_type": "resale_value_random_forest",
            "version": "2026.04.26",
            "trained_at": datetime.now(timezone.utc).isoformat(),
            "pipeline": model,
            "feature_columns": PRICE_FEATURE_COLUMNS,
            "metrics": metrics,
        }
        joblib.dump(artifact, MODEL_PATH)
        return artifact
    finally:
        if owns_session:
            db.close()


if __name__ == "__main__":
    model = train_price_model()
    print(
        "Trained price predictor: "
        f"{model['metrics']['training_rows']} rows, MAE={model['metrics']['mae_lakhs']}"
    )
