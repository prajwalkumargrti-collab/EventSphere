
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from database import get_db
from models.user import User
from models.event import Event
from models.booking import Booking
from app.core.dependencies import get_current_admin


router = APIRouter(
    prefix="/api/admin",
    tags=["Admin Analytics"]
)


@router.get("/analytics")
def get_admin_analytics(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    total_events = db.query(func.count(Event.id)).scalar() or 0

    total_users = (
        db.query(func.count(User.id))
        .filter(User.role == "user")
        .scalar() or 0
    )

    total_bookings = (
        db.query(func.count(Booking.id)).scalar() or 0
    )

    confirmed_bookings = (
        db.query(func.count(Booking.id))
        .filter(Booking.status == "confirmed")
        .scalar() or 0
    )

    cancelled_bookings = (
        db.query(func.count(Booking.id))
        .filter(Booking.status == "cancelled")
        .scalar() or 0
    )

    tickets_sold = (
        db.query(func.coalesce(func.sum(Booking.tickets), 0))
        .filter(Booking.status == "confirmed")
        .scalar()
    )

    total_revenue = (
        db.query(func.coalesce(func.sum(Booking.total_price), 0))
        .filter(Booking.status == "confirmed")
        .scalar()
    )

    return {
        "total_events": total_events,
        "total_users": total_users,
        "total_bookings": total_bookings,
        "confirmed_bookings": confirmed_bookings,
        "cancelled_bookings": cancelled_bookings,
        "tickets_sold": tickets_sold,
        "total_revenue": float(total_revenue)
    }
