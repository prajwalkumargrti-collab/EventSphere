
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field, ConfigDict


class EventCreate(BaseModel):
    event_code: str = Field(min_length=2, max_length=50)
    name: str = Field(min_length=2, max_length=150)
    venue: str = Field(min_length=2, max_length=150)
    category: str = Field(min_length=2, max_length=50)
    date_time: datetime
    ticket_price: Decimal = Field(ge=0)
    seats_available: int = Field(ge=0)


class EventUpdate(BaseModel):
    event_code: str | None = Field(default=None, min_length=2, max_length=50)
    name: str | None = Field(default=None, min_length=2, max_length=150)
    venue: str | None = Field(default=None, min_length=2, max_length=150)
    category: str | None = Field(default=None, min_length=2, max_length=50)
    date_time: datetime | None = None
    ticket_price: Decimal | None = Field(default=None, ge=0)
    seats_available: int | None = Field(default=None, ge=0)


class EventResponse(BaseModel):
    id: int
    event_code: str
    name: str
    venue: str
    category: str
    date_time: datetime
    ticket_price: Decimal
    seats_available: int

    model_config = ConfigDict(from_attributes=True)
class AddSeatsRequest(BaseModel):
    seats: int = Field(ge=1)