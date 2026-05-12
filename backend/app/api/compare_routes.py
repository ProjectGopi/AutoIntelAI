from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.car_schema import CompareRequest, CarResponse
from app.services.compare_service import compare_cars

router = APIRouter(prefix="/compare", tags=["Compare"])


@router.post("/")
def compare(request: CompareRequest, db: Session = Depends(get_db)):
    """
    Compare 2 or more cars and get AI-powered insights.
    Returns car details + intelligent comparison insights.
    """
    if len(request.car_ids) < 2:
        raise HTTPException(status_code=400, detail="At least 2 car IDs are required for comparison")

    result = compare_cars(db, request.car_ids)
    if not result:
        raise HTTPException(status_code=404, detail="One or more cars not found")

    return {
        "cars": [CarResponse.model_validate(car) for car in result["cars"]],
        "insights": result["insights"],
    }
