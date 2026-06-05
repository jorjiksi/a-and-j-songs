import pytest
from unittest.mock import patch
from django.test import Client
from apps.users.models import User
from apps.users.tokens import create_access_token, create_refresh_token, decode_token


@pytest.fixture
def user(db):
    return User.objects.create_user(email="test@example.com", name="Test User")


@pytest.fixture
def auth_client(user):
    client = Client()
    token = create_access_token(user)
    client.cookies["access_token"] = token
    return client, user


# ── Token utils ────────────────────────────────────────────────────────────────

@pytest.mark.django_db
def test_access_token_encode_decode(user):
    token = create_access_token(user)
    payload = decode_token(token)
    assert payload["sub"] == str(user.id)
    assert payload["type"] == "access"


@pytest.mark.django_db
def test_refresh_token_encode_decode(user):
    token = create_refresh_token(user)
    payload = decode_token(token)
    assert payload["sub"] == str(user.id)
    assert payload["type"] == "refresh"


# ── Protected endpoint ────────────────────────────────────────────────────────

@pytest.mark.django_db
def test_me_requires_auth():
    client = Client()
    response = client.get("/api/auth/me/")
    assert response.status_code == 403


@pytest.mark.django_db
def test_me_returns_user_data(auth_client):
    client, user = auth_client
    response = client.get("/api/auth/me/")
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == user.email
    assert data["referral_code"] == user.referral_code


# ── Google login (mocked) ─────────────────────────────────────────────────────

@pytest.mark.django_db
def test_google_login_creates_user():
    mock_google_data = {
        "sub": "google-id-123",
        "email": "newuser@example.com",
        "name": "New User",
        "picture": "https://example.com/avatar.jpg",
        "aud": "test-client-id",
    }
    with patch("apps.users.views._verify_google_token", return_value=mock_google_data):
        client = Client()
        response = client.post(
            "/api/auth/google/",
            data='{"id_token": "fake-token"}',
            content_type="application/json",
        )
    assert response.status_code == 200
    assert response.json()["created"] is True
    assert User.objects.filter(email="newuser@example.com").exists()


@pytest.mark.django_db
def test_google_login_sets_cookies():
    mock_google_data = {
        "sub": "google-id-456",
        "email": "cookie@example.com",
        "name": "Cookie User",
        "aud": "test-client-id",
    }
    with patch("apps.users.views._verify_google_token", return_value=mock_google_data):
        client = Client()
        response = client.post(
            "/api/auth/google/",
            data='{"id_token": "fake-token"}',
            content_type="application/json",
        )
    assert "access_token" in response.cookies
    assert "refresh_token" in response.cookies


@pytest.mark.django_db
def test_google_login_invalid_token():
    with patch("apps.users.views._verify_google_token", side_effect=ValueError("bad token")):
        client = Client()
        response = client.post(
            "/api/auth/google/",
            data='{"id_token": "bad"}',
            content_type="application/json",
        )
    assert response.status_code == 401


# ── Token refresh ─────────────────────────────────────────────────────────────

@pytest.mark.django_db
def test_token_refresh(user):
    client = Client()
    refresh_token = create_refresh_token(user)
    client.cookies["refresh_token"] = refresh_token
    response = client.post("/api/auth/refresh/")
    assert response.status_code == 200
    assert "access_token" in response.cookies


@pytest.mark.django_db
def test_token_refresh_missing_cookie():
    client = Client()
    response = client.post("/api/auth/refresh/")
    assert response.status_code == 401


# ── Logout ────────────────────────────────────────────────────────────────────

@pytest.mark.django_db
def test_logout_clears_cookies(auth_client):
    client, _ = auth_client
    response = client.post("/api/auth/logout/")
    assert response.status_code == 200
