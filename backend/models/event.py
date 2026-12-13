
from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    Numeric,
    CheckConstraint,
)
from sqlalchemy.orm import relationship

from database import Base


class Event(Base):
    __tablename__ = "events"

    __table_args__ = (
        CheckConstraint("ticket_price >= 0"),
        CheckConstraint("seats_available >= 0"),
        CheckConstraint(
            "status IN ('upcoming', 'cancelled', 'completed')"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)
    event_code = Column(String(50), unique=True, nullable=False)
    name = Column(String(150), nullable=False)
    venue = Column(String(200), nullable=False)
    category = Column(String(50), nullable=False)
    date_time = Column(DateTime(timezone=True), nullable=False)
    ticket_price = Column(Numeric(10, 2), nullable=False)
    seats_available = Column(Integer, nullable=False, default=0)

    status = Column(
        String(20),
        nullable=False,
        default="upcoming",
        server_default="upcoming"
    )

    bookings = relationship(
        "Booking",
        back_populates="event"
    )
