
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from database import Base, get_db
from models.user import User
from models.event import Event
from models.booking import Booking
from app.main import app
from datetime import datetime, timedelta, timezone
from jose import jwt
from app.core.security import SECRET_KEY, ALGORITHM
from fastapi import HTTPException
from app.core.dependencies import get_current_admin


# Create an isolated SQLite database for testing
test_engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=test_engine,
)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture
def client():
    Base.metadata.create_all(bind=test_engine)
    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=test_engine)


# Test 1: Successful user registration
def test_register_user_success(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Test User",
            "email": "test@example.com",
            "password": "StrongPass123!"
        }
    )

    assert response.status_code == 201

    data = response.json()

    assert data["name"] == "Test User"
    assert data["email"] == "test@example.com"
    assert "hashed_password" not in data


# Test 2: Duplicate email registration
def test_register_duplicate_email(client):
    user_data = {
        "name": "Test User",
        "email": "test@example.com",
        "password": "StrongPass123!"
    }

    first_response = client.post(
        "/api/auth/register",
        json=user_data
    )

    assert first_response.status_code == 201

    second_response = client.post(
        "/api/auth/register",
        json=user_data
    )

    assert second_response.status_code == 409
    assert second_response.json()["detail"] == (
        "Email already registered"
    )


# Helper: Create a registered user for login tests
def create_test_user(client):
    return client.post(
        "/api/auth/register",
        json={
            "name": "Login User",
            "email": "login@example.com",
            "password": "StrongPass123!"
        }
    )


# Test 3: Successful login
def test_login_success(client):
    create_test_user(client)

    response = client.post(
        "/api/auth/login",
        json={
            "email": "login@example.com",
            "password": "StrongPass123!"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert len(data["access_token"]) > 0


# Test 4: Login with incorrect password
def test_login_invalid_password(client):
    create_test_user(client)

    response = client.post(
        "/api/auth/login",
        json={
            "email": "login@example.com",
            "password": "WrongPassword123!"
        }
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password"
# Test 5: Access protected route without a token
def test_access_protected_route_without_token(client):
    response = client.get("/api/auth/me")

    assert response.status_code == 401


# Test 6: Access protected route with a valid token
def test_access_protected_route_with_token(client):
    # Register a user
    client.post(
        "/api/auth/register",
        json={
            "name": "Login User",
            "email": "protected@example.com",
            "password": "StrongPass123!"
        }
    )

    # Login to obtain JWT
    login_response = client.post(
        "/api/auth/login",
        json={
            "email": "protected@example.com",
            "password": "StrongPass123!"
        }
    )

    assert login_response.status_code == 200

    token = login_response.json()["access_token"]

    # Access protected route using JWT
    response = client.get(
        "/api/auth/me",
        headers={
            "Authorization": f"Bearer {token}"
        }
    )

    assert response.status_code == 200
    assert response.json()["email"] == "protected@example.com"
    # Test 7: Reject an invalid JWT token
def test_access_protected_route_with_invalid_token(client):
    response = client.get(
        "/api/auth/me",
        headers={
            "Authorization": "Bearer invalid.jwt.token"
        }
    )

    assert response.status_code == 401
    # Test 8: Reject an expired JWT token
def test_access_protected_route_with_expired_token(client):
    expired_payload = {
        "sub": "1",
        "role": "user",
        "exp": datetime.now(timezone.utc) - timedelta(minutes=5)
    }

    expired_token = jwt.encode(
        expired_payload,
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    response = client.get(
        "/api/auth/me",
        headers={
            "Authorization": f"Bearer {expired_token}"
        }
    )

    assert response.status_code == 401
    # Test 9: Normal users cannot access admin functions
def test_regular_user_denied_admin_access():
    user = User(role="user")

    with pytest.raises(HTTPException) as error:
        get_current_admin(user)

    assert error.value.status_code == 403
    assert error.value.detail == "Admin access required"


# Test 10: Administrators can access admin functions
def test_admin_allowed_admin_access():
    admin = User(role="admin")

    result = get_current_admin(admin)

    assert result is admin