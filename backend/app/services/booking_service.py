
from datetime import datetime, timezone
from sqlalchemy.orm import Session

from models.event import Event
from models.booking import Booking


def book_tickets(
    db: Session,
    user_id: int,
    event_id: int,
    tickets: int
) -> Booking:

    event = (
        db.query(Event)
        .filter(Event.id == event_id)
        .with_for_update()
        .first()
    )

    if not event:
        raise LookupError("Event not found")

    now = datetime.now(timezone.utc)

    event_date = event.date_time
    if event_date.tzinfo is None:
        event_date = event_date.replace(tzinfo=timezone.utc)

    if event_date <= now:
        raise ValueError("Cannot book tickets for past events")

    if tickets < 1:
        raise ValueError("Ticket count must be at least 1")

    if tickets > event.seats_available:
        raise ValueError("Not enough seats available")

    total_price = event.ticket_price * tickets

    booking = Booking(
        user_id=user_id,
        event_id=event_id,
        tickets=tickets,
        total_price=total_price,
        status="confirmed"
    )

    event.seats_available -= tickets

    db.add(booking)
    db.commit()
    db.refresh(booking)

    return booking

def get_user_bookings(db: Session, user_id: int):
    return (
        db.query(Booking)
        .filter(Booking.user_id == user_id)
        .order_by(Booking.booked_at.desc())
        .all()
    )

def cancel_booking(
    db: Session,
    booking_id: int,
    user_id: int
) -> Booking:

    booking = db.query(Booking).filter(
        Booking.id == booking_id,
        Booking.user_id == user_id
    ).first()

    if not booking:
        raise LookupError("Booking not found")

    if booking.status == "cancelled":
        raise ValueError("Booking already cancelled")

    event = db.query(Event).filter(
        Event.id == booking.event_id
    ).with_for_update().first()

    if not event:
        raise LookupError("Event not found")

    now = datetime.now(timezone.utc)

    event_date = event.date_time
    if event_date.tzinfo is None:
        event_date = event_date.replace(tzinfo=timezone.utc)

    if event_date <= now:
        raise ValueError("Cannot cancel after event has started")

    booking.status = "cancelled"
    event.seats_available += booking.tickets

    db.commit()
    db.refresh(booking)

    return booking
