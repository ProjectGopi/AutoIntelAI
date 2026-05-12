from __future__ import annotations

from app.ml.features import clamp


FUEL_PRICE_DEFAULTS = {
    "petrol": 105.0,
    "diesel": 95.0,
    "cng": 85.0,
    "electric": 1.25,
}


def _running_cost_per_year(car, annual_km: float) -> float:
    fuel_type = (car.fuel_type or "").lower()
    if fuel_type == "electric":
        return annual_km * FUEL_PRICE_DEFAULTS["electric"]

    mileage = float(car.mileage or car.city_mileage or car.highway_mileage or 15)
    mileage = max(mileage, 1.0)
    fuel_price = FUEL_PRICE_DEFAULTS.get(fuel_type, FUEL_PRICE_DEFAULTS["petrol"])
    return annual_km / mileage * fuel_price


def estimate_ownership_cost_for_car(car, annual_km: float = 12000, years: int = 5) -> dict:
    years = int(clamp(float(years), 1, 10))
    annual_km = clamp(float(annual_km), 1000, 50000)

    running_cost = _running_cost_per_year(car, annual_km)
    maintenance_base = float(car.maintenance_cost or 7000)
    insurance_base = float(car.insurance_estimate or max((car.price or 8) * 1800, 12000))

    annual_breakdown = []
    total = 0.0
    for year in range(1, years + 1):
        maintenance = maintenance_base * (1.07 ** (year - 1))
        insurance = insurance_base * (0.91 ** (year - 1))
        yearly_total = running_cost + maintenance + insurance
        total += yearly_total
        annual_breakdown.append(
            {
                "year": year,
                "fuel_or_energy": round(running_cost, 2),
                "maintenance": round(maintenance, 2),
                "insurance": round(insurance, 2),
                "total": round(yearly_total, 2),
            }
        )

    return {
        "car_id": int(car.id),
        "car_name": car.name,
        "annual_km": round(annual_km, 2),
        "years": years,
        "annual_breakdown": annual_breakdown,
        "total_cost": round(total, 2),
        "monthly_average": round(total / (years * 12), 2),
        "cost_per_km": round(total / (annual_km * years), 2),
    }


def estimate_ownership_cost(db, car_id: int, annual_km: float = 12000, years: int = 5) -> dict | None:
    from app.models.car_model import Car

    car = db.query(Car).filter(Car.id == car_id).first()
    if not car:
        return None
    return estimate_ownership_cost_for_car(car, annual_km, years)
