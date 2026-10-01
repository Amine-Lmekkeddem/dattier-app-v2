from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """
    Configuration de l'application, chargée depuis les variables
    d'environnement (injectées par docker-compose depuis .env).
    """

    # Base de données
    DATABASE_URL: str

    # Auth (utilisé à partir du Sprint 1)
    SECRET_KEY: str = "dev_secret_change_me"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # Métadonnées de l'app
    PROJECT_NAME: str = "Dattier Disease Detection API"
    API_V1_PREFIX: str = "/api/v1"

    class Config:
        env_file = ".env"


settings = Settings()
