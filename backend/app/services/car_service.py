from sqlalchemy.orm import Session
from app.models.car_model import Car
from app.schemas.car_schema import CarCreate, CarUpdate


def get_all_cars(db: Session, skip: int = 0, limit: int = 100):
    return db.query(Car).offset(skip).limit(limit).all()


def get_car_by_id(db: Session, car_id: int):
    return db.query(Car).filter(Car.id == car_id).first()


def get_cars_by_brand(db: Session, brand: str):
    return db.query(Car).filter(Car.brand.ilike(f"%{brand}%")).all()


def get_cars_by_filters(
    db: Session,
    brand: str = None,
    fuel_type: str = None,
    body_type: str = None,
    min_price: float = None,
    max_price: float = None,
    transmission: str = None,
):
    query = db.query(Car)
    if brand:
        query = query.filter(Car.brand.ilike(f"%{brand}%"))
    if fuel_type:
        query = query.filter(Car.fuel_type.ilike(fuel_type))
    if body_type:
        query = query.filter(Car.body_type.ilike(body_type))
    if min_price is not None:
        query = query.filter(Car.price >= min_price)
    if max_price is not None:
        query = query.filter(Car.price <= max_price)
    if transmission:
        query = query.filter(Car.transmission.ilike(transmission))
    return query.all()


def create_car(db: Session, car: CarCreate):
    db_car = Car(**car.model_dump())
    db.add(db_car)
    db.commit()
    db.refresh(db_car)
    return db_car


def update_car(db: Session, car_id: int, car_data: CarUpdate):
    db_car = db.query(Car).filter(Car.id == car_id).first()
    if not db_car:
        return None
    update_data = car_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_car, key, value)
    db.commit()
    db.refresh(db_car)
    return db_car


def delete_car(db: Session, car_id: int):
    db_car = db.query(Car).filter(Car.id == car_id).first()
    if not db_car:
        return False
    db.delete(db_car)
    db.commit()
    return True
