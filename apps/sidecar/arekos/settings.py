import os
from dataclasses import dataclass
from pathlib import Path


@dataclass
class Settings:
    default_model: str = "qwen2.5:7b-instruct-q4_K_M"
    ollama_host: str = "http://127.0.0.1:11434"
    sidecar_host: str = "127.0.0.1"
    sidecar_port: int = 8765

    @property
    def data_dir(self) -> Path:
        return Path(os.environ.get("APPDATA", str(Path.home()))) / "AreKosAI"

    @property
    def db_path(self) -> Path:
        return self.data_dir / "chats.db"

    @property
    def recordings_dir(self) -> Path:
        return self.data_dir / "recordings"

    @property
    def screenshots_dir(self) -> Path:
        return self.data_dir / "screenshots"

    @property
    def transcripts_dir(self) -> Path:
        return self.data_dir / "transcripts"

    @property
    def logs_dir(self) -> Path:
        return self.data_dir / "logs"

    def ensure_dirs(self) -> None:
        for p in (
            self.data_dir,
            self.recordings_dir,
            self.screenshots_dir,
            self.transcripts_dir,
            self.logs_dir,
        ):
            p.mkdir(parents=True, exist_ok=True)


settings = Settings()
