from __future__ import annotations

from datetime import datetime, timezone

import joblib
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

from app.core.database import SessionLocal
from app.ml.features import (
    FEATURE_COLUMNS,
    MODEL_DIR,
    cars_to_dataframe,
    build_preprocessor,
    dataframe_summary,
)
from app.models.car_model import Car


MODEL_PATH = MODEL_DIR / "recommender.pkl"


def train_recommender(db=None) -> dict:
    owns_session = db is None
    db = db or SessionLocal()
    try:
        cars = db.query(Car).order_by(Car.id).all()
        if len(cars) < 2:
            raise ValueError("At least 2 cars are required to train the recommender.")

        df = cars_to_dataframe(cars)
        preprocessor = build_preprocessor()
        feature_matrix = preprocessor.fit_transform(df[FEATURE_COLUMNS])

        n_clusters = min(5, max(2, len(cars) // 4))
        n_clusters = min(n_clusters, len(cars))
        kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=20)
        clusters = kmeans.fit_predict(feature_matrix)

        metrics = {"cluster_count": int(n_clusters), "silhouette_score": None}
        if len(set(clusters)) > 1 and len(cars) > n_clusters:
            metrics["silhouette_score"] = float(silhouette_score(feature_matrix, clusters))

        artifact = {
            "model_type": "content_kmeans_recommender",
            "version": "2026.04.26",
            "trained_at": datetime.now(timezone.utc).isoformat(),
            "preprocessor": preprocessor,
            "kmeans": kmeans,
            "feature_matrix": feature_matrix,
            "car_ids": [int(car.id) for car in cars],
            "clusters": [int(cluster) for cluster in clusters],
            "feature_columns": FEATURE_COLUMNS,
            "summary": dataframe_summary(df),
            "metrics": metrics,
        }

        joblib.dump(artifact, MODEL_PATH)
        return artifact
    finally:
        if owns_session:
            db.close()


if __name__ == "__main__":
    model = train_recommender()
    print(
        "Trained recommender: "
        f"{len(model['car_ids'])} cars, {model['metrics']['cluster_count']} clusters"
    )
