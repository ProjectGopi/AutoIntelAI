import os
from pathlib import Path
from dotenv import load_dotenv

# Load .env from project root (one level above backend/)
env_path = Path(__file__).resolve().parent.parent.parent.parent / ".env"
load_dotenv(dotenv_path=env_path)


class Settings:
    APP_TITLE: str = os.getenv("APP_TITLE", "AutoIntel AI")
    APP_VERSION: str = os.getenv("APP_VERSION", "1.0.0")
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./autointel.db")
    DEBUG: bool = os.getenv("DEBUG", "True").lower() == "true"

settings = Settings()
