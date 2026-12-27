import cv2
import jwt
import numpy as np
import pytest

from core.security import SECRET_KEY

SHIPMENT = {"tracking_number": "SHP-7001", "origin": "Santos", "destination": "Hamburg", "content_type": "Coffee"}


def photo(change=None, shift=False) -> bytes:
    rng = np.random.default_rng(1)
    image = np.full((800, 1200, 3), 110, np.uint8)
    for _ in range(220):
        centre = (int(rng.integers(0, 1200)), int(rng.integers(0, 800)))
        colour = tuple(int(v) for v in rng.integers(40, 200, 3))
        cv2.circle(image, centre, int(rng.integers(6, 30)), colour, -1)
    if change:
        cv2.rectangle(image, *change, (20, 20, 20), -1)
    if shift:
        matrix = cv2.getRotationMatrix2D((600, 400), 4, 1.05)
        matrix[:, 2] += (35, -22)
        image = cv2.warpAffine(image, matrix, (1200, 800), borderMode=cv2.BORDER_REFLECT)
    return cv2.imencode(".jpg", image)[1].tobytes()


def inspect(client, auth, current: bytes):
    files = {
        "original_image": ("a.jpg", photo(), "image/jpeg"),
        "current_image": ("b.jpg", current, "image/jpeg"),
    }
    return client.post("/api/v1/inspections/SHP-7001", files=files, headers=auth)


@pytest.mark.parametrize("path", ["/api/v1/shipments/", "/api/v1/inspections/SHP-7001", "/api/v1/ai/trust-score/x"])
def test_data_needs_sign_in(client, path):
    assert client.get(path).status_code == 401


def test_forged_and_expired_tokens_are_refused(client):
    forged = jwt.encode({"sub": "tester", "exp": 4102444800}, "another-key-that-is-also-long-enough", algorithm="HS256")
    expired = jwt.encode({"sub": "tester", "exp": 1}, SECRET_KEY, algorithm="HS256")
    for token in (forged, expired):
        response = client.get("/api/v1/shipments/", headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 401


def test_repeated_wrong_passwords_lock_the_account(client):
    body = {"username": "guessed", "password": "wrong"}
    codes = [client.post("/api/v1/auth/login", json=body).status_code for _ in range(6)]
    assert codes == [401] * 5 + [429]


def test_register_shipment(client, auth):
    assert client.post("/api/v1/shipments/", json=SHIPMENT, headers=auth).status_code == 200
    assert client.post("/api/v1/shipments/", json=SHIPMENT, headers=auth).status_code == 400
    bad = {**SHIPMENT, "tracking_number": "a b/c"}
    assert client.post("/api/v1/shipments/", json=bad, headers=auth).status_code == 422


def test_shifted_camera_is_not_tampering(client, auth):
    assert inspect(client, auth, photo(shift=True)).json()["risk_level"] == "LOW"


def test_damage_is_flagged_and_saved(client, auth):
    result = inspect(client, auth, photo(change=((200, 150), (1000, 650)))).json()
    assert result["risk_level"] == "HIGH"
    saved = client.get("/api/v1/inspections/SHP-7001", headers=auth).json()
    assert saved["report_hash"] == result["report_hash"]


def test_unreadable_photo_is_rejected(client, auth):
    assert inspect(client, auth, b"not an image").status_code == 400


def test_agent_says_when_not_set_up(client, auth):
    response = client.post("/api/v1/agent/chat", json={"message": "hi"}, headers=auth)
    assert response.status_code == 503


def test_dashboard_counts_only_the_newest_result(client, auth):
    before = client.get("/api/v1/stats/", headers=auth).json()
    inspect(client, auth, photo(change=((200, 150), (1000, 650))))
    inspect(client, auth, photo())
    after = client.get("/api/v1/stats/", headers=auth).json()

    assert after["inspections_run"] == before["inspections_run"] + 2
    assert after["latest_risk"]["SHP-7001"] == "LOW"
    assert sum(after["latest_risk_counts"].values()) == after["shipments_inspected"]
    assert len(after["daily"]) == 14
    assert sum(after["daily"][-1][level] for level in ("LOW", "MEDIUM", "HIGH")) >= 2


def test_dashboard_needs_sign_in(client):
    assert client.get("/api/v1/stats/").status_code == 401
