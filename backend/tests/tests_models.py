
from models.user import User
from models.event import Event
from models.booking import Booking


def test_user_model_has_required_fields():
    columns = User.__table__.columns.keys()

    assert "id" in columns
    assert "name" in columns
    assert "email" in columns
    assert "hashed_password" in columns
    assert "role" in columns


def test_event_model_has_required_fields():
    columns = Event.__table__.columns.keys()

    assert "id" in columns
    assert "event_code" in columns
    assert "name" in columns
    assert "venue" in columns
    assert "category" in columns
    assert "date_time" in columns
    assert "ticket_price" in columns
    assert "seats_available" in columns


def test_booking_model_has_required_fields():
    columns = Booking.__table__.columns.keys()

    assert "id" in columns
    assert "user_id" in columns
    assert "event_id" in columns
    assert "tickets" in columns
    assert "total_price" in columns
    assert "booked_at" in columns
    assert "status" in columns
