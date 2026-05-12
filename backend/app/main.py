from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import car_routes, search_routes, compare_routes, recommendation_routes, ml_routes
from app.core.config import settings
from app.core.database import engine, Base
from app.models import car_model  # noqa: F401 - ensures tables are registered

# Create all DB tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.APP_TITLE,
    version=settings.APP_VERSION,
    description="Intelligent Car Discovery & Decision Platform powered by AI/ML",
)

# CORS - allow React frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(car_routes.router)
app.include_router(search_routes.router)
app.include_router(compare_routes.router)
app.include_router(recommendation_routes.router)
app.include_router(ml_routes.router)


@app.get("/")
def home():
    return {
        "message": "AutoIntel AI Backend Running",
        "version": settings.APP_VERSION,
        "docs": "/docs",
    }
