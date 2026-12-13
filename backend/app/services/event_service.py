
from datetime import datetime, timezone
from decimal import Decimal

from sqlalchemy.orm import Session

from models.event import Event
from models.booking import Booking


def create_event(db: Session, event_data) -> Event:
    existing_event = db.query(Event).filter(
        Event.event_code == event_data.event_code
    ).first()

    if existing_event:
        raise ValueError("Event code already exists")

    new_event = Event(
        event_code=event_data.event_code,
        name=event_data.name,
        venue=event_data.venue,
        category=event_data.category,
        date_time=event_data.date_time,
        ticket_price=event_data.ticket_price,
        seats_available=event_data.seats_available,
    )

    db.add(new_event)
    db.commit()
    db.refresh(new_event)

    return new_event


def get_upcoming_events(db: Session):
    now = datetime.now(timezone.utc)

    return (
        db.query(Event)
        .filter(Event.date_time > now)
        .order_by(Event.date_time.asc())
        .all()
    )


def search_events(
    db: Session,
    name: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    date_from: datetime | None = None,
    date_to: datetime | None = None,
    price_min: Decimal | None = None,
    price_max: Decimal | None = None,
):
    now = datetime.now(timezone.utc)

    query = db.query(Event).filter(
        Event.date_time > now
    )

    if name:
        query = query.filter(
            Event.name.ilike(f"%{name}%")
        )

    if venue:
        query = query.filter(
            Event.venue.ilike(f"%{venue}%")
        )

    if category:
        query = query.filter(
            Event.category.ilike(f"%{category}%")
        )

    if date_from:
        query = query.filter(
            Event.date_time >= date_from
        )

    if date_to:
        query = query.filter(
            Event.date_time <= date_to
        )

    if price_min is not None:
        query = query.filter(
            Event.ticket_price >= price_min
        )

    if price_max is not None:
        query = query.filter(
            Event.ticket_price <= price_max
        )

    return query.order_by(
        Event.date_time.asc()
    ).all()


def update_event(
    db: Session,
    event_id: int,
    event_data
) -> Event:

    event = db.query(Event).filter(
        Event.id == event_id
    ).first()

    if not event:
        raise LookupError("Event not found")

    updates = event_data.model_dump(
        exclude_unset=True
    )

    if "event_code" in updates:
        existing_event = db.query(Event).filter(
            Event.event_code == updates["event_code"],
            Event.id != event_id
        ).first()

        if existing_event:
            raise ValueError("Event code already exists")

    for field, value in updates.items():
        setattr(event, field, value)

    db.commit()
    db.refresh(event)

    return event


def delete_event(
    db: Session,
    event_id: int
) -> None:

    event = db.query(Event).filter(
        Event.id == event_id
    ).first()

    if not event:
        raise LookupError("Event not found")

    # Only active bookings should prevent event deletion.
    confirmed_booking = db.query(Booking).filter(
        Booking.event_id == event_id,
        Booking.status == "confirmed"
    ).first()

    if confirmed_booking:
        raise ValueError(
            "Cannot delete this event because confirmed bookings exist."
        )

    # All associated bookings are cancelled, so delete
    # their records before deleting the event.
    db.query(Booking).filter(
        Booking.event_id == event_id,
        Booking.status == "cancelled"
    ).delete(synchronize_session=False)

    db.delete(event)
    db.commit()


def add_event_seats(
    db: Session,
    event_id: int,
    seats: int
) -> Event:

    event = db.query(Event).filter(
        Event.id == event_id
    ).first()

    if not event:
        raise LookupError("Event not found")

    event.seats_available += seats

    db.commit()
    db.refresh(event)

    return event
