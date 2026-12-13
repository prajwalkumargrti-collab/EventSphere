
from datetime import datetime
from decimal import Decimal

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    status,
)
from sqlalchemy.orm import Session

from database import get_db
from models.user import User

from app.schemas.event import (
    EventCreate,
    EventUpdate,
    EventResponse,
    AddSeatsRequest,
)

from app.services.event_service import (
    create_event,
    get_upcoming_events,
    search_events,
    update_event,
    delete_event,
    add_event_seats,
)

from app.core.dependencies import get_current_admin


router = APIRouter(
    prefix="/api/events",
    tags=["Events"]
)


# Admin: Create a new event
@router.post(
    "",
    response_model=EventResponse,
    status_code=status.HTTP_201_CREATED
)
def add_event(
    event_data: EventCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    try:
        return create_event(db, event_data)

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error)
        )


# Public: Search events
@router.get(
    "/search",
    response_model=list[EventResponse]
)
def search_event_list(
    name: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    date_from: datetime | None = None,
    date_to: datetime | None = None,
    price_min: Decimal | None = Query(default=None, ge=0),
    price_max: Decimal | None = Query(default=None, ge=0),
    db: Session = Depends(get_db),
):
    if date_from and date_to and date_from > date_to:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="date_from cannot be later than date_to"
        )

    if price_min is not None and price_max is not None:
        if price_min > price_max:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="price_min cannot exceed price_max"
            )

    return search_events(
        db=db,
        name=name,
        venue=venue,
        category=category,
        date_from=date_from,
        date_to=date_to,
        price_min=price_min,
        price_max=price_max,
    )


# Public: View upcoming events
@router.get(
    "",
    response_model=list[EventResponse]
)
def list_events(
    db: Session = Depends(get_db),
):
    return get_upcoming_events(db)


# Admin: Update an event
@router.put(
    "/{event_id}",
    response_model=EventResponse
)
def edit_event(
    event_id: int,
    event_data: EventUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    try:
        return update_event(db, event_id, event_data)

    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error)
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error)
        )


# Admin: Delete an event
@router.delete(
    "/{event_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def remove_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    try:
        delete_event(db, event_id)
        return None

    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error)
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error)
        )


# Admin: Add more seats to an event
@router.post(
    "/{event_id}/add-seats",
    response_model=EventResponse
)
def add_seats(
    event_id: int,
    seat_data: AddSeatsRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    try:
        return add_event_seats(
            db=db,
            event_id=event_id,
            seats=seat_data.seats
        )

    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error)
        )
