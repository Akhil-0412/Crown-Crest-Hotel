"""Offline test setup: no network, no real keys, temp SQLite DB."""
import os
import shutil
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).parent.parent
sys.path.insert(0, str(ROOT))

# Clear before src.mcp_server is first imported (test modules import it at collection time)
for _k in [k for k in os.environ if k.startswith("GMAIL_")] + ["SPACE_ID"]:
    os.environ.pop(_k, None)

# The other files in tests/ are manual scripts that call live APIs (Cartesia,
# Groq, LiveKit, Gmail...) or need a running server. Pytest must not collect them.
collect_ignore_glob = ["test_[!o]*.py", "dispatch_test.py"]


@pytest.fixture(autouse=True)
def offline_env(monkeypatch, tmp_path):
    for key in ("RESEND_API_KEY", "GROQ_API_KEY", "CARTESIA_API_KEY",
                "LIVEKIT_URL", "LIVEKIT_API_KEY", "LIVEKIT_API_SECRET", "SPACE_ID"):
        monkeypatch.delenv(key, raising=False)
    for key in [k for k in os.environ if k.startswith("GMAIL_")]:
        monkeypatch.delenv(key, raising=False)

    import src.database as db
    import src.mcp_server as mcp_server
    monkeypatch.setattr(db, "DB_PATH", tmp_path / "test.db")      # temp DB
    shutil.copytree(ROOT / "templates", tmp_path / "templates")
    monkeypatch.setattr(mcp_server, "PROJECT_ROOT", tmp_path)     # invoices go to tmp
    db.init_db()
