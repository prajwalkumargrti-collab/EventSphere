
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.services.booking_service import get_user_bookings
from database import get_db
from models.user import User
from app.services.booking_service import cancel_booking

from app.core.dependencies import get_current_user
from app.schemas.booking import BookingCreate, BookingResponse
from app.services.booking_service import book_tickets


router = APIRouter(
    prefix="/api",
    tags=["Bookings"]
)


@router.post(
    "/events/{event_id}/book",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED
)
def create_booking(
    event_id: int,
    booking_data: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        return book_tickets(
            db=db,
            user_id=current_user.id,
            event_id=event_id,
            tickets=booking_data.tickets
        )

    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error)
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error)
        )

@router.get(
    "/bookings/me",
    response_model=list[BookingResponse]
)
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_user_bookings(
        db=db,
        user_id=current_user.id
    )

@router.post(
    "/bookings/{booking_id}/cancel",
    response_model=BookingResponse
)
def cancel_user_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        return cancel_booking(
            db=db,
            booking_id=booking_id,
            user_id=current_user.id
        )

    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error)
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error)
        )
