from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "sqlite:///./qa_manager.db"
    upload_dir: str = "./uploads/evidences"
    max_upload_size: int = 5 * 1024 * 1024
    cors_origins: str = "http://localhost:5173,http://localhost"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
