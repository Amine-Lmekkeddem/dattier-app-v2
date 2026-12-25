from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Configuration de l'application.
    Les variables sont chargées depuis l'environnement
    ou le fichier .env en développement local.
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # Base de données
    DATABASE_URL: str

    # Authentification JWT
    SECRET_KEY: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # Métadonnées
    PROJECT_NAME: str = "Dattier Disease Detection API"
    API_V1_PREFIX: str = "/api/v1"


settings = Settings()
