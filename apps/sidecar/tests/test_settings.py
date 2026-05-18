from arekos.settings import Settings


def test_settings_default_data_dir_uses_appdata(monkeypatch, tmp_path):
    monkeypatch.setenv("APPDATA", str(tmp_path))
    s = Settings()
    assert s.data_dir == tmp_path / "AreKosAI"


def test_settings_subpaths_match_spec(monkeypatch, tmp_path):
    monkeypatch.setenv("APPDATA", str(tmp_path))
    s = Settings()
    assert s.db_path == s.data_dir / "chats.db"
    assert s.recordings_dir == s.data_dir / "recordings"
    assert s.screenshots_dir == s.data_dir / "screenshots"
    assert s.transcripts_dir == s.data_dir / "transcripts"
    assert s.logs_dir == s.data_dir / "logs"


def test_default_model_is_qwen():
    s = Settings()
    assert s.default_model == "qwen2.5:7b-instruct-q4_K_M"


def test_ensure_dirs_creates_layout(monkeypatch, tmp_path):
    monkeypatch.setenv("APPDATA", str(tmp_path))
    s = Settings()
    s.ensure_dirs()
    for p in (s.data_dir, s.recordings_dir, s.screenshots_dir, s.transcripts_dir, s.logs_dir):
        assert p.exists() and p.is_dir()
