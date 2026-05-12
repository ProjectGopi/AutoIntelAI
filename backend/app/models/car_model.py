from sqlalchemy import Column, Integer, String, Float, Text
from app.core.database import Base


class Car(Base):
    __tablename__ = "cars"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    brand = Column(String, nullable=False, index=True)
    model = Column(String)
    year = Column(Integer)
    price = Column(Float, nullable=False)           # in lakhs
    mileage = Column(Float)                          # km/l
    fuel_type = Column(String, index=True)           # Petrol, Diesel, Electric, CNG
    transmission = Column(String)                    # Manual, Automatic
    engine_cc = Column(Integer)                      # engine displacement in cc
    body_type = Column(String, index=True)           # SUV, Sedan, Hatchback, etc.
    seating_capacity = Column(Integer)
    safety_rating = Column(Float)                    # out of 5
    city_mileage = Column(Float)                     # km/l in city
    highway_mileage = Column(Float)                  # km/l on highway
    ground_clearance = Column(Float)                 # mm
    boot_space = Column(Integer)                     # litres
    insurance_estimate = Column(Float)               # annual in INR
    maintenance_cost = Column(Float)                 # annual avg in INR
    resale_value_3yr = Column(Float)                 # estimated resale after 3 years
    description = Column(Text)
    image_url = Column(String)