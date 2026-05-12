from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.ml.inference.detect_anomaly import detect_all_anomalies, detect_car_anomaly
from app.ml.inference.ownership import estimate_ownership_cost
from app.ml.inference.predict_price import predict_resale_value
from app.ml.training.train_anomaly import train_anomaly_detector
from app.ml.training.train_price_model import train_price_model
from app.ml.training.train_recommender import train_recommender
from app.schemas.car_schema import (
    AnomalyDetectionRequest,
    AnomalyDetectionResponse,
    OwnershipCostRequest,
    OwnershipCostResponse,
    PricePredictionRequest,
    PricePredictionResponse,
)

router = APIRouter(prefix="/ml", tags=["ML Insights"])


@router.post("/price-prediction", response_model=PricePredictionResponse)
def price_prediction(request: PricePredictionRequest, db: Session = Depends(get_db)):
    result = predict_resale_value(db, request.car_id, request.years_old)
    if not result:
        raise HTTPException(status_code=404, detail="Car not found")
    return result


@router.post("/ownership-cost", response_model=OwnershipCostResponse)
def ownership_cost(request: OwnershipCostRequest, db: Session = Depends(get_db)):
    result = estimate_ownership_cost(db, request.car_id, request.annual_km, request.years)
    if not result:
        raise HTTPException(status_code=404, detail="Car not found")
    return result


@router.post("/detect-anomaly", response_model=AnomalyDetectionResponse)
def detect_anomaly(request: AnomalyDetectionRequest, db: Session = Depends(get_db)):
    result = detect_car_anomaly(db, request.car_id)
    if not result:
        raise HTTPException(status_code=404, detail="Car not found")
    return result


@router.get("/anomalies", response_model=list[AnomalyDetectionResponse])
def anomalies(db: Session = Depends(get_db)):
    return detect_all_anomalies(db)


@router.post("/train")
def train_models(db: Session = Depends(get_db)):
    recommender = train_recommender(db)
    price = train_price_model(db)
    anomaly = train_anomaly_detector(db)
    return {
        "message": "ML models trained successfully",
        "models": {
            "recommender": recommender["metrics"],
            "price_predictor": price["metrics"],
            "anomaly_detector": anomaly["metrics"],
        },
    }
