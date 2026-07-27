from fastapi.testclient import TestClient

from atx_updates.main import app


def test_liveness() -> None:
    response = TestClient(app).get("/api/v1/health/live")

    assert response.status_code == 200
    assert response.json() == {"status": "ok", "version": "0.1.0"}
