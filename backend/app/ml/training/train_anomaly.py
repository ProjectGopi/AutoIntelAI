from __future__ import annotations

from datetime import datetime, timezone

import joblib
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.pipeline import Pipeline

from app.core.database import SessionLocal
from app.ml.features import FEATURE_COLUMNS, MODEL_DIR, build_preprocessor, cars_to_dataframe
from app.models.car_model import Car


MODEL_PATH = MODEL_DIR / "anomaly_detector.pkl"


def train_anomaly_detector(db=None) -> dict:
    owns_session = db is None
    db = db or SessionLocal()
    try:
        cars = db.query(Car).order_by(Car.id).all()
        if len(cars) < 3:
            raise ValueError("At least 3 cars are required to train anomaly detection.")

        df = cars_to_dataframe(cars)
        pipeline = Pipeline(
            steps=[
                ("preprocessor", build_preprocessor()),
                (
                    "detector",
                    IsolationForest(
                        contamination=0.12,
                        random_state=42,
                        n_estimators=200,
                    ),
                ),
            ]
        )
        pipeline.fit(df[FEATURE_COLUMNS])

        scores = pipeline.decision_function(df[FEATURE_COLUMNS])
        artifact = {
            "model_type": "isolation_forest_price_anomaly",
            "version": "2026.04.26",
            "trained_at": datetime.now(timezone.utc).isoformat(),
            "pipeline": pipeline,
            "feature_columns": FEATURE_COLUMNS,
            "car_ids": [int(car.id) for car in cars],
            "score_threshold": float(np.percentile(scores, 12)),
            "training_scores": {
                int(car.id): float(score) for car, score in zip(cars, scores, strict=False)
            },
            "metrics": {"training_rows": int(len(cars))},
        }

        joblib.dump(artifact, MODEL_PATH)
        return artifact
    finally:
        if owns_session:
            db.close()


if __name__ == "__main__":
    model = train_anomaly_detector()
    print(
        "Trained anomaly detector: "
        f"{model['metrics']['training_rows']} cars, threshold={model['score_threshold']:.4f}"
    )
