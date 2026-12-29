"""Integration tests for Page 1 authentication (AUTH-01, AUTH-02, AUTH-03)."""

import uuid

import pytest
from fastapi.testclient import TestClient

from app.core.security.password import hash_password
from app.infrastructure.cache.redis_client import redis_client
from app.infrastructure.database import SessionLocal
from app.main import app
from app.models.iam.models import Role, User, UserRole


@pytest.fixture
def test_user():
    """Create a temporary user in PostgreSQL and clean up after the test."""
    db = SessionLocal()
    email = f"test_{uuid.uuid4().hex[:8]}@lftpm.local"
    password = "TestPassword123!"

    role = db.query(Role).filter(Role.name == "consumer").first()
    if role is None:
        role = Role(name="consumer")
        db.add(role)
        db.flush()

    user = User(
        email=email,
        full_name="Test Consumer",
        password_hash=hash_password(password),
        is_active=True,
    )
    db.add(user)
    db.flush()
    db.add(UserRole(user_id=user.id, role_id=role.id))
    db.commit()

    yield {"id": user.id, "email": email, "password": password}

    # Cleanup
    redis_client.delete(f"login_fail:testclient:{email}")
    db.query(User).filter(User.id == user.id).delete()
    db.commit()
    db.close()


def test_auth_01_login_success(test_user):
    """AUTH-01: Valid email & password returns 200, access JWT, and HttpOnly refresh cookie."""
    client = TestClient(app)
    res = client.post(
        "/api/v1/auth/login",
        json={"email": test_user["email"], "password": test_user["password"]},
    )
    assert res.status_code == 200
    body = res.json()
    assert "access_token" in body
    assert body["token_type"] == "bearer"
    assert body["user"]["email"] == test_user["email"]
    assert "lftpm_refresh_token" in res.cookies

    me_res = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {body['access_token']}"},
    )
    assert me_res.status_code == 200
    assert me_res.json()["email"] == test_user["email"]


def test_auth_02_refresh_rotation_and_replay_detection(test_user):
    """AUTH-02: Refresh rotates token; replaying the old token returns 401 and revokes sessions."""
    client = TestClient(app)
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": test_user["email"], "password": test_user["password"]},
    )
    assert login_res.status_code == 200
    old_cookie = login_res.cookies.get("lftpm_refresh_token")
    assert old_cookie

    # First refresh succeeds and rotates cookie
    refresh_res = client.post("/api/v1/auth/refresh")
    assert refresh_res.status_code == 200
    new_cookie = refresh_res.cookies.get("lftpm_refresh_token")
    assert new_cookie and new_cookie != old_cookie

    # Replay old token -> 401
    replay_client = TestClient(app)
    replay_client.cookies.set("lftpm_refresh_token", old_cookie)
    replay_res = replay_client.post("/api/v1/auth/refresh")
    assert replay_res.status_code == 401


def test_auth_03_login_rate_limiting(test_user):
    """AUTH-03: 6th consecutive failed login from same IP/email returns 429."""
    client = TestClient(app)
    for _ in range(5):
        res = client.post(
            "/api/v1/auth/login",
            json={"email": test_user["email"], "password": "WrongPassword!"},
        )
        assert res.status_code == 401

    res_6 = client.post(
        "/api/v1/auth/login",
        json={"email": test_user["email"], "password": "WrongPassword!"},
    )
    assert res_6.status_code == 429
