from sqlalchemy.orm import Session

from app.ml.inference.ownership import estimate_ownership_cost_for_car
from app.ml.inference.predict_price import predict_resale_for_car
from app.models.car_model import Car


def compare_cars(db: Session, car_ids: list[int]):
    """Fetch cars by IDs and generate comparison data with AI insights."""
    cars = db.query(Car).filter(Car.id.in_(car_ids)).all()
    if len(cars) < 2:
        return None

    comparison = {
        "cars": cars,
        "insights": _generate_insights(db, cars),
    }
    return comparison


def _generate_insights(db: Session, cars: list[Car]) -> list[str]:
    """Decision insights using rule scoring plus trained ML resale predictions."""
    insights = []

    mileage_cars = [(c, c.mileage) for c in cars if c.mileage]
    if len(mileage_cars) >= 2:
        best = max(mileage_cars, key=lambda x: x[1])
        insights.append(f"{best[0].name} has the best mileage at {best[1]} km/l")

    price_cars = [(c, c.price) for c in cars if c.price]
    if len(price_cars) >= 2:
        cheapest = min(price_cars, key=lambda x: x[1])
        insights.append(f"{cheapest[0].name} is the most affordable at Rs. {cheapest[1]} lakhs")

    safety_cars = [(c, c.safety_rating) for c in cars if c.safety_rating]
    if len(safety_cars) >= 2:
        safest = max(safety_cars, key=lambda x: x[1])
        insights.append(f"{safest[0].name} has the highest safety rating ({safest[1]}/5)")

    cost_cars = [
        (c, estimate_ownership_cost_for_car(c, annual_km=12000, years=1)["total_cost"])
        for c in cars
    ]
    if len(cost_cars) >= 2:
        lowest_cost = min(cost_cars, key=lambda x: x[1])
        insights.append(
            f"{lowest_cost[0].name} has the lowest predicted annual ownership cost "
            f"(Rs. {lowest_cost[1]:,.0f})"
        )

    resale_cars = [(c, predict_resale_for_car(db, c, 3)["predicted_value_lakhs"]) for c in cars]
    if len(resale_cars) >= 2:
        best_resale = max(resale_cars, key=lambda x: x[1])
        insights.append(
            f"{best_resale[0].name} is predicted to retain the highest resale value "
            f"after 3 years at Rs. {best_resale[1]:.2f} lakhs"
        )

    value_scores = []
    for car in cars:
        ownership = estimate_ownership_cost_for_car(car, annual_km=12000, years=1)["total_cost"]
        predicted_resale = predict_resale_for_car(db, car, 3)["predicted_value_lakhs"]
        price = car.price or 1
        score = (
            (predicted_resale / price) * 45
            + ((car.safety_rating or 3) / 5) * 30
            + max(0, 25 - ownership / 5000)
        )
        value_scores.append((car, score))
    if len(value_scores) >= 2:
        best_value = max(value_scores, key=lambda x: x[1])
        insights.append(
            f"{best_value[0].name} has the strongest AI value score for resale, safety, "
            "and ownership balance"
        )

    if not insights:
        insights.append("Not enough data to generate comparison insights yet.")

    return insights
