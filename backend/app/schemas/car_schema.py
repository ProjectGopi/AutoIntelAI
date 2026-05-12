from pydantic import BaseModel
from typing import Optional


# --- Base Schema ---
class CarBase(BaseModel):
    name: str
    brand: str
    model: Optional[str] = None
    year: Optional[int] = None
    price: float
    mileage: Optional[float] = None
    fuel_type: str
    transmission: Optional[str] = None
    engine_cc: Optional[int] = None
    body_type: Optional[str] = None
    seating_capacity: Optional[int] = None
    safety_rating: Optional[float] = None
    city_mileage: Optional[float] = None
    highway_mileage: Optional[float] = None
    ground_clearance: Optional[float] = None
    boot_space: Optional[int] = None
    insurance_estimate: Optional[float] = None
    maintenance_cost: Optional[float] = None
    resale_value_3yr: Optional[float] = None
    description: Optional[str] = None
    image_url: Optional[str] = None


# --- Create Schema ---
class CarCreate(CarBase):
    pass


# --- Update Schema ---
class CarUpdate(BaseModel):
    name: Optional[str] = None
    brand: Optional[str] = None
    model: Optional[str] = None
    year: Optional[int] = None
    price: Optional[float] = None
    mileage: Optional[float] = None
    fuel_type: Optional[str] = None
    transmission: Optional[str] = None
    engine_cc: Optional[int] = None
    body_type: Optional[str] = None
    seating_capacity: Optional[int] = None
    safety_rating: Optional[float] = None
    city_mileage: Optional[float] = None
    highway_mileage: Optional[float] = None
    ground_clearance: Optional[float] = None
    boot_space: Optional[int] = None
    insurance_estimate: Optional[float] = None
    maintenance_cost: Optional[float] = None
    resale_value_3yr: Optional[float] = None
    description: Optional[str] = None
    image_url: Optional[str] = None


# --- Response Schema ---
class CarResponse(CarBase):
    id: int

    class Config:
        from_attributes = True


# --- Search/Recommendation Schemas ---
class SearchQuery(BaseModel):
    query: str  # NLP-based search text


class RecommendationRequest(BaseModel):
    budget: float                           # max budget in lakhs
    fuel_preference: Optional[str] = None   # Petrol, Diesel, Electric
    body_type: Optional[str] = None         # SUV, Sedan, Hatchback
    usage: Optional[str] = None             # city, highway, mixed
    transmission: Optional[str] = None      # Manual, Automatic
    min_seating_capacity: Optional[int] = None
    priority: Optional[str] = None          # mileage, safety, ownership, value


class CompareRequest(BaseModel):
    car_ids: list[int]  # list of car IDs to compare


class PricePredictionRequest(BaseModel):
    car_id: int
    years_old: int  # how many years from now


class RecommendationItem(BaseModel):
    car: CarResponse
    score: float
    cluster: Optional[int] = None
    ml_similarity: Optional[float] = None
    estimated_annual_cost: Optional[float] = None
    predicted_resale_value_3yr: Optional[float] = None
    reasons: list[str]


class RecommendationResponse(BaseModel):
    model: str
    trained_at: str
    notes: list[str] = []
    recommendations: list[RecommendationItem]


class ParsedSearchIntent(BaseModel):
    query: str
    intent: str
    budget: Optional[float] = None
    body_type: Optional[str] = None
    fuel_preference: Optional[str] = None
    transmission: Optional[str] = None
    usage: Optional[str] = None
    priority: Optional[str] = None
    min_seating_capacity: Optional[int] = None


class IntelligentSearchResponse(BaseModel):
    parsed_intent: ParsedSearchIntent
    model: str
    trained_at: str
    notes: list[str] = []
    results: list[RecommendationItem]


class PricePredictionResponse(BaseModel):
    car_id: int
    car_name: str
    years_old: int
    current_price_lakhs: float
    predicted_value_lakhs: float
    depreciation_lakhs: float
    depreciation_percent: float
    model: str
    trained_at: str
    metrics: dict


class OwnershipCostRequest(BaseModel):
    car_id: int
    annual_km: Optional[float] = 12000
    years: Optional[int] = 5


class OwnershipCostResponse(BaseModel):
    car_id: int
    car_name: str
    annual_km: float
    years: int
    annual_breakdown: list[dict]
    total_cost: float
    monthly_average: float
    cost_per_km: float


class AnomalyDetectionRequest(BaseModel):
    car_id: int


class AnomalyDetectionResponse(BaseModel):
    car_id: int
    car_name: str
    is_anomaly: bool
    is_overpriced: bool
    is_underpriced: bool
    anomaly_score: float
    severity: float
    similar_median_price_lakhs: float
    price_gap_lakhs: float
    reasons: list[str]
    model: str
    trained_at: str
