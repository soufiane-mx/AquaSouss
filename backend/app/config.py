from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_ENV: str = "SIMULATION"
    DATABASE_URL: str = "mysql+pymysql://root:@localhost:3306/aquasouss_mvp"
    JWT_SECRET_KEY: str = "aquasouss_secret_key_dev_change_me_32_chars_min"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 480
    CORS_ORIGINS: str = "http://localhost:5173"
    GEMINI_API_KEY: str = ""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
