from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    firebase_sa_path: str = "../Jalyan Firebase Admin SDK.json"
    firebase_project_id: str = "jalyan"
    allowed_agent_emails: str = ""
    allowed_agent_domains: str = ""
    enable_synthetic: bool = False
    cors_origins: str = "http://localhost:5173"

    @property
    def allowed_emails(self) -> set[str]:
        return {e.strip().lower() for e in self.allowed_agent_emails.split(",") if e.strip()}

    @property
    def allowed_domains(self) -> set[str]:
        return {d.strip().lower() for d in self.allowed_agent_domains.split(",") if d.strip()}

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def sa_key_path(self) -> Path:
        p = Path(self.firebase_sa_path)
        if not p.is_absolute():
            p = Path(__file__).resolve().parent.parent / p
        return p


settings = Settings()
