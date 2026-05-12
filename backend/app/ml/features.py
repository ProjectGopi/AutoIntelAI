from __future__ import annotations

from pathlib import Path
from statistics import median
from typing import Iterable

import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler


MODEL_DIR = Path(__file__).resolve().parent / "models"
MODEL_DIR.mkdir(parents=True, exist_ok=True)

NUMERIC_FEATURES = [
    "year",
    "price",
    "mileage",
    "engine_cc",
    "seating_capacity",
    "safety_rating",
    "city_mileage",
    "highway_mileage",
    "ground_clearance",
    "boot_space",
    "insurance_estimate",
    "maintenance_cost",
    "resale_value_3yr",
    "resale_retention",
]

CATEGORICAL_FEATURES = [
    "brand",
    "fuel_type",
    "transmission",
    "body_type",
]

FEATURE_COLUMNS = NUMERIC_FEATURES + CATEGORICAL_FEATURES


def safe_float(value, default: float = 0.0) -> float:
    if value is None:
        return default
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def safe_int(value, default: int = 0) -> int:
    if value is None:
        return default
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


def car_to_feature_dict(car) -> dict:
    price = safe_float(getattr(car, "price", 0.0))
    resale_value = safe_float(getattr(car, "resale_value_3yr", 0.0))
    resale_retention = resale_value / price if price > 0 and resale_value > 0 else 0.62

    return {
        "id": getattr(car, "id", None),
        "name": getattr(car, "name", ""),
        "brand": getattr(car, "brand", "") or "Unknown",
        "year": safe_int(getattr(car, "year", None), 2024),
        "price": price,
        "mileage": safe_float(getattr(car, "mileage", None)),
        "fuel_type": getattr(car, "fuel_type", None) or "Unknown",
        "transmission": getattr(car, "transmission", None) or "Unknown",
        "engine_cc": safe_int(getattr(car, "engine_cc", None)),
        "body_type": getattr(car, "body_type", None) or "Unknown",
        "seating_capacity": safe_int(getattr(car, "seating_capacity", None), 5),
        "safety_rating": safe_float(getattr(car, "safety_rating", None), 3.0),
        "city_mileage": safe_float(getattr(car, "city_mileage", None)),
        "highway_mileage": safe_float(getattr(car, "highway_mileage", None)),
        "ground_clearance": safe_float(getattr(car, "ground_clearance", None)),
        "boot_space": safe_int(getattr(car, "boot_space", None)),
        "insurance_estimate": safe_float(getattr(car, "insurance_estimate", None)),
        "maintenance_cost": safe_float(getattr(car, "maintenance_cost", None)),
        "resale_value_3yr": resale_value,
        "resale_retention": resale_retention,
    }


def cars_to_dataframe(cars: Iterable) -> pd.DataFrame:
    rows = [car_to_feature_dict(car) for car in cars]
    if not rows:
        return pd.DataFrame(columns=["id", "name", *FEATURE_COLUMNS])
    return pd.DataFrame(rows)


def build_preprocessor(
    numeric_features: list[str] | None = None,
    categorical_features: list[str] | None = None,
) -> ColumnTransformer:
    numeric_features = numeric_features or NUMERIC_FEATURES
    categorical_features = categorical_features or CATEGORICAL_FEATURES

    numeric_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
        ]
    )
    categorical_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("onehot", OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
        ]
    )

    return ColumnTransformer(
        transformers=[
            ("numeric", numeric_pipeline, numeric_features),
            ("categorical", categorical_pipeline, categorical_features),
        ],
        remainder="drop",
    )


def dataframe_summary(df: pd.DataFrame) -> dict:
    summary = {
        "numeric_medians": {},
        "categorical_modes": {},
    }

    for column in NUMERIC_FEATURES:
        values = [
            safe_float(value)
            for value in df.get(column, pd.Series(dtype=float)).tolist()
            if value is not None
        ]
        summary["numeric_medians"][column] = median(values) if values else 0.0

    for column in CATEGORICAL_FEATURES:
        series = df.get(column, pd.Series(dtype=str)).dropna()
        summary["categorical_modes"][column] = (
            str(series.mode().iloc[0]) if not series.empty else "Unknown"
        )

    return summary


def clamp(value: float, minimum: float, maximum: float) -> float:
    return max(minimum, min(maximum, value))
