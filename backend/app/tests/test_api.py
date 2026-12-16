from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def _login(email: str, password: str) -> str:
    res = client.post("/api/auth/login", json={"email": email, "password": password})
    assert res.status_code == 200, res.text
    return res.json()["access_token"]


def test_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_auth_admin_and_user():
    admin_token = _login("rachid@domaine-souss.ma", "Admin1234!")
    user_token = _login("youssef@domaine-souss.ma", "User1234!")

    r_admin = client.get("/api/auth/me", headers={"Authorization": f"Bearer {admin_token}"})
    assert r_admin.status_code == 200
    assert r_admin.json()["role"] == "ADMIN"

    r_user = client.get("/api/auth/me", headers={"Authorization": f"Bearer {user_token}"})
    assert r_user.status_code == 200
    assert r_user.json()["role"] == "USER"


def test_user_cannot_access_admin_endpoints():
    user_token = _login("youssef@domaine-souss.ma", "User1234!")
    headers = {"Authorization": f"Bearer {user_token}"}

    assert client.get("/api/team", headers=headers).status_code == 403
    assert client.post("/api/safety/reset", headers=headers).status_code == 403


def test_user_cannot_start_unauthorized_sector():
    user_token = _login("youssef@domaine-souss.ma", "User1234!")
    headers = {"Authorization": f"Bearer {user_token}"}

    res = client.post("/api/irrigation/start", json={"sector_id": "sec_ev3"}, headers=headers)
    assert res.status_code == 403
    assert res.json()["detail"] == "Secteur non autorisé"


def test_chatbot_refuses_equipment_control_and_answers_reservoir():
    admin_token = _login("rachid@domaine-souss.ma", "Admin1234!")
    headers = {"Authorization": f"Bearer {admin_token}"}

    r_ctrl = client.post("/api/chatbot/message", json={"message": "Ch3el lia pompe."}, headers=headers)
    assert r_ctrl.status_code == 200
    assert r_ctrl.json()["mode"] == "READ_ONLY_GUARD"

    r_tank = client.post("/api/chatbot/message", json={"message": "Ch7al b9a lia d lma f bassin?"}, headers=headers)
    assert r_tank.status_code == 200
    assert "m³" in r_tank.json()["reply"]
