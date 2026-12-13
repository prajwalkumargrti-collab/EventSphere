
import pytest
from datetime import datetime, timezone, timedelta

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from database import Base, get_db
from models.user import User
from models.event import Event
from app.main import app
from app.core.security import hash_password


# Database setup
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


# Helper functions
def create_user_token(client, email="booking@example.com"):
    register_response = client.post(
        "/api/auth/register",
        json={
            "name": "Booking User",
            "email": email,
            "password": "StrongPass123!",
        },
    )

    assert register_response.status_code == 201

    login_response = client.post(
        "/api/auth/login",
        json={
            "email": email,
            "password": "StrongPass123!",
        },
    )

    assert login_response.status_code == 200

    return login_response.json()["access_token"]


def create_admin_token(client):
    db = TestingSessionLocal()

    admin = User(
        name="Admin User",
        email="admin@example.com",
        hashed_password=hash_password("AdminPass123!"),
        role="admin",
    )

    db.add(admin)
    db.commit()
    db.close()

    response = client.post(
        "/api/auth/login",
        json={
            "email": "admin@example.com",
            "password": "AdminPass123!",
        },
    )

    assert response.status_code == 200

    return response.json()["access_token"]


def create_event(client, token):
    response = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "event_code": "BOOK001",
            "name": "Python Developer Conference",
            "venue": "Bangalore Convention Centre",
            "category": "conference",
            "date_time": "2027-08-15T10:00:00+05:30",
            "ticket_price": "1000.00",
            "seats_available": 10,
        },
    )

    assert response.status_code == 201
    return response.json()


# Test 1: Book tickets
def test_user_can_book_tickets(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client)

    event = create_event(client, admin_token)

    response = client.post(
        f"/api/events/{event['id']}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 2},
    )

    assert response.status_code == 201

    data = response.json()

    assert data["tickets"] == 2
    assert float(data["total_price"]) == 2000.00
    assert data["status"] == "confirmed"


# Test 2: Reject excess tickets
def test_booking_more_than_available_seats(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client)

    event = create_event(client, admin_token)

    response = client.post(
        f"/api/events/{event['id']}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 11},
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Not enough seats available"


# Test 3: View own bookings
def test_user_can_view_own_bookings(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client)

    event = create_event(client, admin_token)

    booking_response = client.post(
        f"/api/events/{event['id']}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 2},
    )

    assert booking_response.status_code == 201

    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["event_id"] == event["id"]
    assert response.json()[0]["tickets"] == 2
    assert response.json()[0]["status"] == "confirmed"


# Test 4: Protect booking privacy
def test_user_cannot_view_other_users_bookings(client):
    admin_token = create_admin_token(client)
    first_user_token = create_user_token(client, "first@example.com")

    event = create_event(client, admin_token)

    booking_response = client.post(
        f"/api/events/{event['id']}/book",
        headers={"Authorization": f"Bearer {first_user_token}"},
        json={"tickets": 2},
    )

    assert booking_response.status_code == 201

    second_user_token = create_user_token(client, "second@example.com")

    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {second_user_token}"},
    )

    assert response.status_code == 200
    assert response.json() == []


# Test 5: Cancel own booking
def test_user_can_cancel_booking(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client)

    event = create_event(client, admin_token)

    booking_response = client.post(
        f"/api/events/{event['id']}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 2},
    )

    assert booking_response.status_code == 201
    booking_id = booking_response.json()["id"]

    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200
    assert response.json()["status"] == "cancelled"

    events_response = client.get(
        "/api/events",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert events_response.json()[0]["seats_available"] == 10


# Test 6: Prevent unauthorized cancellation
def test_user_cannot_cancel_another_users_booking(client):
    admin_token = create_admin_token(client)
    user1_token = create_user_token(client, "user1@example.com")
    user2_token = create_user_token(client, "user2@example.com")

    event = create_event(client, admin_token)

    booking_response = client.post(
        f"/api/events/{event['id']}/book",
        headers={"Authorization": f"Bearer {user1_token}"},
        json={"tickets": 2},
    )

    assert booking_response.status_code == 201
    booking_id = booking_response.json()["id"]

    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {user2_token}"},
    )

    assert response.status_code == 404


# Test 7: Prevent duplicate cancellation
def test_user_cannot_cancel_booking_twice(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client)

    event = create_event(client, admin_token)

    booking_response = client.post(
        f"/api/events/{event['id']}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 2},
    )

    assert booking_response.status_code == 201
    booking_id = booking_response.json()["id"]

    first_response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert first_response.status_code == 200

    second_response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert second_response.status_code == 400


# Test 8: Reject past-event booking
def test_user_cannot_book_past_event(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client)

    event_response = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "event_code": "PAST001",
            "name": "Past Conference",
            "venue": "Bangalore",
            "category": "conference",
            "date_time": "2025-01-01T10:00:00+05:30",
            "ticket_price": "1000.00",
            "seats_available": 10,
        },
    )

    assert event_response.status_code == 201
    event = event_response.json()

    booking_response = client.post(
        f"/api/events/{event['id']}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 2},
    )

    assert booking_response.status_code == 400


# Test 9: Preserve booking price
def test_booking_price_remains_unchanged(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client)

    event = create_event(client, admin_token)

    booking_response = client.post(
        f"/api/events/{event['id']}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 2},
    )

    assert booking_response.status_code == 201
    assert float(booking_response.json()["total_price"]) == 2000.00

    update_response = client.put(
        f"/api/events/{event['id']}",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"ticket_price": "1500.00"},
    )

    assert update_response.status_code == 200

    bookings_response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert bookings_response.status_code == 200

    updated_booking = bookings_response.json()[0]

    assert float(updated_booking["total_price"]) == 2000.00


# Test 10: Reject zero tickets
def test_user_cannot_book_zero_tickets(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client)

    event = create_event(client, admin_token)

    response = client.post(
        f"/api/events/{event['id']}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 0},
    )

    assert response.status_code == 422


# Test 11: Reject nonexistent event
def test_user_cannot_book_nonexistent_event(client):
    user_token = create_user_token(client)

    response = client.post(
        "/api/events/99999/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 2},
    )

    assert response.status_code == 404


# Test 12: Prevent duplicate seat restoration
def test_duplicate_cancellation_does_not_restore_seats_twice(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client)

    event = create_event(client, admin_token)

    booking_response = client.post(
        f"/api/events/{event['id']}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 2},
    )

    assert booking_response.status_code == 201
    booking_id = booking_response.json()["id"]

    first_response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert first_response.status_code == 200

    second_response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert second_response.status_code == 400

    events_response = client.get(
        "/api/events",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert events_response.json()[0]["seats_available"] == 10


# Test 13: Reject cancellation after event starts
def test_user_cannot_cancel_after_event_starts(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client)

    event = create_event(client, admin_token)

    booking_response = client.post(
        f"/api/events/{event['id']}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 2},
    )

    assert booking_response.status_code == 201
    booking_id = booking_response.json()["id"]

    db = TestingSessionLocal()

    past_date = datetime.now(timezone.utc) - timedelta(minutes=5)

    db.query(Event).filter(
        Event.id == event["id"]
    ).update({"date_time": past_date})

    db.commit()
    db.close()

    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 400

    db = TestingSessionLocal()

    updated_event = db.query(Event).filter(
        Event.id == event["id"]
    ).first()

    assert updated_event.seats_available == 8

    db.close()


# Test 14: Reject nonexistent booking cancellation
def test_user_cannot_cancel_nonexistent_booking(client):
    user_token = create_user_token(client)

    response = client.post(
        "/api/bookings/99999/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 404
