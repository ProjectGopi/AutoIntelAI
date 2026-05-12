# AutoIntel AI

Intelligent car discovery and decision platform built with FastAPI, SQLAlchemy,
SQLite/PostgreSQL-ready storage, and scikit-learn ML modules.

## Current Project Analysis

- Backend is the active part of the project. It has FastAPI routes for cars,
  search, comparison, recommendations, and ML insights.
- Frontend files are scaffolded but currently empty, so the ML upgrade is wired
  into the backend API first.
- Seed data contains 20 realistic Indian car-market entries with price,
  mileage, safety, ownership, and resale fields.
- The earlier `app/ml` package only had empty placeholder files and zero-byte
  model artifacts. It now contains trainable inference and training modules.

## Implemented ML Upgrade

- Smart recommendations: content-based feature vectors plus KMeans clustering
  and value scoring.
- NLP-like search intent extraction: budget, body type, fuel, transmission,
  usage, priority, and family seating intent.
- AI comparison insights: mileage, affordability, safety, ownership cost,
  ML-predicted resale, and value score.
- Resale value prediction: Random Forest regression trained from depreciation
  curves generated from the seeded car data.
- Ownership cost prediction: fuel or energy, maintenance, insurance, total,
  monthly average, and cost per km.
- Anomaly detection: Isolation Forest plus similar-car price gap analysis.

## Useful Backend Commands

Run from `backend/`.

```powershell
.\venv\Scripts\python.exe seed_data.py
.\venv\Scripts\python.exe -m app.ml.training.train_recommender
.\venv\Scripts\python.exe -m app.ml.training.train_price_model
.\venv\Scripts\python.exe -m app.ml.training.train_anomaly
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

## Key API Endpoints

- `POST /recommendations/`
- `POST /search/ai`
- `POST /ml/price-prediction`
- `POST /ml/ownership-cost`
- `POST /ml/detect-anomaly`
- `GET /ml/anomalies`
- `POST /ml/train`
- `POST /compare/`

Example recommendation body:

```json
{
  "budget": 15,
  "body_type": "SUV",
  "usage": "city",
  "priority": "safety",
  "min_seating_capacity": 5
}
```

## Suggested Next Implementation Step

Build the React frontend screens around the new rich API responses:

- Search page with Google-like query input and parsed intent chips.
- Recommendation cards showing score, reasons, predicted ownership cost, and
  resale value.
- Compare page with AI insight panels instead of only a static table.
- ML insights page for resale prediction and anomaly detection.
