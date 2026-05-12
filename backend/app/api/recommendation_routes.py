from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.ml.inference.recommend import recommend_cars
from app.schemas.car_schema import RecommendationRequest, RecommendationResponse

router = APIRouter(prefix="/recommendations", tags=["Recommendations"])


@router.post("/", response_model=RecommendationResponse)
def get_recommendations(request: RecommendationRequest, db: Session = Depends(get_db)):
    """
    Get AI-powered car recommendations based on user preferences.
    Uses content-based similarity, KMeans cluster affinity, and value scoring.
    """
    return recommend_cars(db, request)
