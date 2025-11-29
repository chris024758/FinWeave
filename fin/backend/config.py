import os
from pathlib import Path
from dotenv import load_dotenv


BASE_DIR = Path(__file__).resolve().parent
ENV_PATH = BASE_DIR / ".env"

load_dotenv(ENV_PATH)


class Settings:
    def __init__(self) -> None:
        self.google_maps_api_key: str | None = os.getenv("GOOGLE_MAPS_API_KEY")
        self.ai_studio_api_key: str | None = os.getenv("AI_STUDIO_API_KEY")
        self.database_url: str = os.getenv(
            "DATABASE_URL", f"sqlite:///{BASE_DIR / 'leadgen.db'}"
        )
        self.default_radius_km: float = float(os.getenv("DEFAULT_RADIUS_KM", 5))


settings = Settings()
