from __future__ import annotations

import re


BODY_ALIASES = {
    "suv": "SUV",
    "compact suv": "SUV",
    "sedan": "Sedan",
    "hatchback": "Hatchback",
    "hatch": "Hatchback",
}

FUEL_ALIASES = {
    "petrol": "Petrol",
    "diesel": "Diesel",
    "electric": "Electric",
    "ev": "Electric",
    "cng": "CNG",
}

TRANSMISSION_ALIASES = {
    "automatic": "Automatic",
    "auto": "Automatic",
    "manual": "Manual",
}

USAGE_KEYWORDS = {
    "city": "city",
    "commute": "city",
    "traffic": "city",
    "highway": "highway",
    "long drive": "highway",
    "touring": "highway",
    "mixed": "mixed",
}

PRIORITY_KEYWORDS = {
    "mileage": "mileage",
    "fuel efficient": "mileage",
    "efficiency": "mileage",
    "safe": "safety",
    "safety": "safety",
    "family": "safety",
    "cheap to maintain": "ownership",
    "low maintenance": "ownership",
    "ownership": "ownership",
    "value": "value",
    "resale": "value",
}


def _contains(text: str, phrase: str) -> bool:
    return re.search(rf"\b{re.escape(phrase)}\b", text) is not None


def _extract_budget(text: str) -> float | None:
    patterns = [
        r"(?:under|below|within|upto|up to|less than)\s+(\d+(?:\.\d+)?)\s*(crore|crores|cr|lakhs|lakh|lacs|lac|l)?",
        r"(\d+(?:\.\d+)?)\s*(crore|crores|cr|lakhs|lakh|lacs|lac|l)\s+(?:budget|range)",
        r"(\d+(?:\.\d+)?)\s*(crore|crores|cr|lakhs|lakh|lacs|lac|l)",
    ]
    for pattern in patterns:
        match = re.search(pattern, text)
        if not match:
            continue
        amount = float(match.group(1))
        unit = (match.group(2) or "lakh").lower()
        if unit in {"crore", "crores", "cr"}:
            return amount * 100
        return amount
    return None


def _extract_from_aliases(text: str, aliases: dict[str, str]) -> str | None:
    for phrase, value in sorted(aliases.items(), key=lambda item: len(item[0]), reverse=True):
        if _contains(text, phrase):
            return value
    return None


def _extract_usage(text: str) -> str | None:
    for phrase, usage in USAGE_KEYWORDS.items():
        if _contains(text, phrase):
            return usage
    return "mixed" if any(_contains(text, word) for word in ["daily", "regular"]) else None


def _extract_priority(text: str) -> str | None:
    for phrase, priority in PRIORITY_KEYWORDS.items():
        if _contains(text, phrase):
            return priority
    if any(_contains(text, word) for word in ["best", "recommend", "suggest"]):
        return "value"
    return None


def parse_search_query(query: str) -> dict:
    text = (query or "").strip().lower()
    min_seating = None
    if any(_contains(text, word) for word in ["family", "7 seater", "seven seater"]):
        min_seating = 7 if "7 seater" in text or "seven seater" in text else 5

    intent = "search"
    if any(_contains(text, word) for word in ["best", "suggest", "recommend", "under"]):
        intent = "recommendation"
    if _contains(text, "compare"):
        intent = "comparison"

    return {
        "query": query,
        "intent": intent,
        "budget": _extract_budget(text),
        "body_type": _extract_from_aliases(text, BODY_ALIASES),
        "fuel_preference": _extract_from_aliases(text, FUEL_ALIASES),
        "transmission": _extract_from_aliases(text, TRANSMISSION_ALIASES),
        "usage": _extract_usage(text),
        "priority": _extract_priority(text),
        "min_seating_capacity": min_seating,
    }
