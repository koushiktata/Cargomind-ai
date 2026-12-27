import pytest
from sqlalchemy import create_engine, inspect, text

from conftest import PASSWORD, sign_in
from core import schema

SHIPMENT = {"tracking_number": "SHP-8001", "origin": "Oslo", "destination": "Porto", "content_type": "Fish"}

# (method, path) pairs that change data or cost money
WRITES = [
    ("post", "/api/v1/shipments/"),
    ("post", "/api/v1/inspections/SHP-8001"),
    ("post", "/api/v1/ai/evaluate-risk"),
    ("post", "/api/v1/agent/chat"),
]


@pytest.mark.parametrize("method,path", WRITES)
def test_viewer_cannot_change_anything(client, viewer, method, path):
    assert client.request(method, path, json={}, headers=viewer).status_code == 403


@pytest.mark.parametrize("path", ["/api/v1/shipments/", "/api/v1/stats/", "/api/v1/auth/me"])
def test_every_role_can_read(client, auth, inspector, viewer, path):
    for headers in (auth, inspector, viewer):
        assert client.get(path, headers=headers).status_code == 200


def test_inspector_can_register_but_not_manage_users(client, inspector, viewer):
    assert client.post("/api/v1/shipments/", json=SHIPMENT, headers=inspector).status_code == 200
    assert client.get("/api/v1/users/", headers=inspector).status_code == 403
    assert client.get("/api/v1/users/", headers=viewer).status_code == 403
    promote = client.patch("/api/v1/users/inspector", json={"role": "admin"}, headers=inspector)
    assert promote.status_code == 403


def test_role_changes_and_removal_apply_to_open_sessions(client, auth):
    body = {"username": "temp.user", "password": PASSWORD, "role": "viewer"}
    assert client.post("/api/v1/users/", json=body, headers=auth).status_code == 201
    temp = sign_in(client, "temp.user")
    chat = {"message": "hi"}

    assert client.post("/api/v1/agent/chat", json=chat, headers=temp).status_code == 403
    client.patch("/api/v1/users/temp.user", json={"role": "inspector"}, headers=auth)
    # 503: allowed in, but the agent isn't set up in tests
    assert client.post("/api/v1/agent/chat", json=chat, headers=temp).status_code == 503

    assert client.delete("/api/v1/users/temp.user", headers=auth).status_code == 204
    assert client.get("/api/v1/shipments/", headers=temp).status_code == 401
    # A new account with the same name must not revive the old sign-in
    client.post("/api/v1/users/", json=body, headers=auth)
    assert client.get("/api/v1/shipments/", headers=temp).status_code == 401


def test_admin_cannot_lock_themselves_out(client, auth):
    assert client.patch("/api/v1/users/tester", json={"role": "viewer"}, headers=auth).status_code == 400
    assert client.delete("/api/v1/users/tester", headers=auth).status_code == 400


def test_bad_users_are_rejected(client, auth):
    for change in ({"role": "root"}, {"password": "short"}, {"username": "a b"}):
        body = {"username": "someone", "password": PASSWORD, "role": "viewer", **change}
        assert client.post("/api/v1/users/", json=body, headers=auth).status_code == 422


def test_old_accounts_become_viewers(tmp_path):
    engine = create_engine(f"sqlite:///{tmp_path}/old.db")
    with engine.begin() as conn:
        conn.execute(text("CREATE TABLE users (id INTEGER PRIMARY KEY, username VARCHAR, password_hash VARCHAR)"))
        conn.execute(text("INSERT INTO users (username, password_hash) VALUES ('old', 'x')"))
        schema._add_role_column(conn)
        schema._add_role_column(conn)  # safe to run on every start
        assert "role" in [c["name"] for c in inspect(conn).get_columns("users")]
        assert conn.execute(text("SELECT role FROM users")).scalar_one() == "viewer"
