from sqlalchemy import (
    Column, Integer, ForeignKey,
    DateTime, Numeric, String, CheckConstraint
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base


class Booking(Base):
    __tablename__ = "bookings"

    __table_args__ = (
        CheckConstraint("tickets >= 1"),
        CheckConstraint("total_price >= 0"),
    )

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)

    tickets = Column(Integer, nullable=False)
    total_price = Column(Numeric(10, 2), nullable=False)

    booked_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now()
    )

    status = Column(String(20), nullable=False, default="confirmed")

    user = relationship("User", back_populates="bookings")
    event = relationship("Event", back_populates="bookings")