from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional

from app.core.database import get_db
from app.schemas.car_schema import CarCreate, CarUpdate, CarResponse
from app.services import car_service

router = APIRouter(prefix="/cars", tags=["Cars"])


@router.get("/", response_model=list[CarResponse])
def get_all_cars(
    skip: int = 0,
    limit: int = 100,
    brand: Optional[str] = None,
    fuel_type: Optional[str] = None,
    body_type: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    transmission: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """Get all cars with optional filters."""
    if any([brand, fuel_type, body_type, min_price, max_price, transmission]):
        return car_service.get_cars_by_filters(
            db, brand, fuel_type, body_type, min_price, max_price, transmission
        )
    return car_service.get_all_cars(db, skip, limit)


@router.get("/{car_id}", response_model=CarResponse)
def get_car(car_id: int, db: Session = Depends(get_db)):
    """Get a single car by ID."""
    car = car_service.get_car_by_id(db, car_id)
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")
    return car


@router.post("/", response_model=CarResponse, status_code=201)
def create_car(car: CarCreate, db: Session = Depends(get_db)):
    """Add a new car to the database."""
    return car_service.create_car(db, car)


@router.put("/{car_id}", response_model=CarResponse)
def update_car(car_id: int, car_data: CarUpdate, db: Session = Depends(get_db)):
    """Update an existing car."""
    car = car_service.update_car(db, car_id, car_data)
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")
    return car


@router.delete("/{car_id}")
def delete_car(car_id: int, db: Session = Depends(get_db)):
    """Delete a car."""
    success = car_service.delete_car(db, car_id)
    if not success:
        raise HTTPException(status_code=404, detail="Car not found")
    return {"message": "Car deleted successfully"}