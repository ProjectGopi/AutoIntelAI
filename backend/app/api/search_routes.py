from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.car_schema import SearchQuery, CarResponse, IntelligentSearchResponse
from app.services.search_service import intelligent_search_cars, search_cars

router = APIRouter(prefix="/search", tags=["Search"])


@router.post("/", response_model=list[CarResponse])
def search(query: SearchQuery, db: Session = Depends(get_db)):
    """
    Search cars using natural language query.
    Uses intent extraction and the ML recommender when possible.
    Example: "Best SUV under 15 lakhs for family"
    """
    results = search_cars(db, query.query)
    return results


@router.get("/", response_model=list[CarResponse])
def search_get(q: str = "", db: Session = Depends(get_db)):
    """GET-based search for simple query strings."""
    results = search_cars(db, q)
    return results


@router.post("/ai", response_model=IntelligentSearchResponse)
def intelligent_search(query: SearchQuery, db: Session = Depends(get_db)):
    """Search with parsed intent, ML ranking scores, and recommendation reasons."""
    return intelligent_search_cars(db, query.query)


@router.get("/ai", response_model=IntelligentSearchResponse)
def intelligent_search_get(q: str = "", db: Session = Depends(get_db)):
    """GET-based AI search with parsed intent and ML ranking scores."""
    return intelligent_search_cars(db, q)
