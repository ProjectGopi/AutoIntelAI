def format_price(price_in_lakhs: float) -> str:
    """Format price in Indian lakhs notation."""
    if price_in_lakhs >= 100:
        return f"₹{price_in_lakhs / 100:.2f} Cr"
    return f"₹{price_in_lakhs:.2f} Lakh"


def format_mileage(kmpl: float) -> str:
    """Format mileage with unit."""
    return f"{kmpl:.1f} km/l"
