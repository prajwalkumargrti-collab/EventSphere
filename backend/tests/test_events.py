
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
from app.core.security import hash_password


# Create isolated SQLite database for testing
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


def create_admin_token():
    db = TestingSessionLocal()

    admin = User(
        name="Admin User",
        email="admin@example.com",
        hashed_password=hash_password("AdminPass123!"),
        role="admin",
    )

    db.add(admin)
    db.commit()
    db.refresh(admin)
    db.close()

    response = client_instance.post(
        "/api/auth/login",
        json={
            "email": "admin@example.com",
            "password": "AdminPass123!",
        },
    )

    return response.json()["access_token"]


# Test 1: Admin can create an event
def test_admin_create_event(client):
    global client_instance
    client_instance = client

    token = create_admin_token()

    response = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "event_code": "EVT001",
            "name": "Tech Conference",
            "venue": "Bangalore Convention Centre",
            "category": "conference",
            "date_time": "2027-06-15T10:00:00+05:30",
            "ticket_price": "1500.00",
            "seats_available": 100,
        },
    )

    assert response.status_code == 201
    assert response.json()["event_code"] == "EVT001"
    assert response.json()["name"] == "Tech Conference"
    assert response.json()["seats_available"] == 100


# Test 2: Normal users cannot create events
def test_regular_user_cannot_create_event(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Regular User",
            "email": "user@example.com",
            "password": "StrongPass123!",
        },
    )

    assert response.status_code == 201

    login_response = client.post(
        "/api/auth/login",
        json={
            "email": "user@example.com",
            "password": "StrongPass123!",
        },
    )

    token = login_response.json()["access_token"]

    event_response = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "event_code": "EVT002",
            "name": "Music Concert",
            "venue": "Bangalore Arena",
            "category": "concert",
            "date_time": "2027-07-15T18:00:00+05:30",
            "ticket_price": "1000.00",
            "seats_available": 200,
        },
    )

    assert event_response.status_code == 403
# Test 3: Reject duplicate event codes
def test_admin_cannot_create_duplicate_event_code(client):
    global client_instance
    client_instance = client

    token = create_admin_token()

    event_data = {
        "event_code": "EVT001",
        "name": "Tech Conference",
        "venue": "Bangalore Convention Centre",
        "category": "conference",
        "date_time": "2027-06-15T10:00:00+05:30",
        "ticket_price": "1500.00",
        "seats_available": 100,
    }

    first_response = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {token}"},
        json=event_data,
    )

    assert first_response.status_code == 201

    second_response = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {token}"},
        json=event_data,
    )

    assert second_response.status_code == 409
    assert second_response.json()["detail"] == (
        "Event code already exists"
    )

# Test 4: List upcoming events
def test_list_upcoming_events(client):
    global client_instance
    client_instance = client

    token = create_admin_token()

    event_data = {
        "event_code": "EVT003",
        "name": "Python Conference",
        "venue": "Bangalore Hall",
        "category": "conference",
        "date_time": "2027-08-15T10:00:00+05:30",
        "ticket_price": "1200.00",
        "seats_available": 100,
    }

    create_response = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {token}"},
        json=event_data,
    )

    assert create_response.status_code == 201

    response = client.get(
        "/api/events",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["event_code"] == "EVT003"


# Test 5: Search events by name
def test_search_events_by_name(client):
    global client_instance
    client_instance = client

    token = create_admin_token()

    event_data = {
        "event_code": "EVT004",
        "name": "AI Technology Summit",
        "venue": "Bangalore Tech Park",
        "category": "conference",
        "date_time": "2027-09-15T10:00:00+05:30",
        "ticket_price": "2000.00",
        "seats_available": 150,
    }

    client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {token}"},
        json=event_data,
    )

    response = client.get(
        "/api/events/search",
        params={"name": "AI Technology"},
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["name"] == "AI Technology Summit"


# Test 6: Admin can update an event
def test_admin_update_event(client):
    global client_instance
    client_instance = client

    token = create_admin_token()

    event_data = {
        "event_code": "EVT005",
        "name": "Original Conference",
        "venue": "Bangalore Hall",
        "category": "conference",
        "date_time": "2027-10-15T10:00:00+05:30",
        "ticket_price": "1500.00",
        "seats_available": 100,
    }

    create_response = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {token}"},
        json=event_data,
    )

    event_id = create_response.json()["id"]

    update_response = client.put(
        f"/api/events/{event_id}",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "name": "Updated Technology Conference",
            "ticket_price": "2000.00",
        },
    )

    assert update_response.status_code == 200
    assert update_response.json()["name"] == (
        "Updated Technology Conference"
    )
    assert update_response.json()["ticket_price"] == "2000.00"


# Test 7: Admin can delete an event
def test_admin_delete_event(client):
    global client_instance
    client_instance = client

    token = create_admin_token()

    event_data = {
        "event_code": "EVT006",
        "name": "Music Festival",
        "venue": "Bangalore Arena",
        "category": "concert",
        "date_time": "2027-11-15T18:00:00+05:30",
        "ticket_price": "1000.00",
        "seats_available": 200,
    }

    create_response = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {token}"},
        json=event_data,
    )

    event_id = create_response.json()["id"]

    delete_response = client.delete(
        f"/api/events/{event_id}",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert delete_response.status_code == 204
# Test 8: Admin can add seats to an event
def test_admin_can_add_seats(client):
    global client_instance
    client_instance = client

    token = create_admin_token()

    event_data = {
        "event_code": "EVT007",
        "name": "Developer Conference",
        "venue": "Bangalore Hall",
        "category": "conference",
        "date_time": "2027-12-15T10:00:00+05:30",
        "ticket_price": "1500.00",
        "seats_available": 100,
    }

    create_response = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {token}"},
        json=event_data,
    )

    event_id = create_response.json()["id"]

    response = client.post(
        f"/api/events/{event_id}/add-seats",
        headers={"Authorization": f"Bearer {token}"},
        json={"seats": 50},
    )

    assert response.status_code == 200
    assert response.json()["seats_available"] == 150