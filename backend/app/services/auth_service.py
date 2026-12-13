
from sqlalchemy.orm import Session

from models.user import User
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token
)


def register_user(
    db: Session,
    name: str,
    email: str,
    password: str
) -> User:

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise ValueError("Email already registered")

    hashed_password = hash_password(password)

    new_user = User(
        name=name,
        email=email,
        hashed_password=hashed_password,
        role="user"
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


def login_user(
    db: Session,
    email: str,
    password: str
) -> dict:

    # Find user by email
    user = db.query(User).filter(
        User.email == email
    ).first()

    # Check email and password
    if not user or not verify_password(
        password,
        user.hashed_password
    ):
        raise ValueError("Invalid email or password")

    # Generate JWT token
    access_token = create_access_token(
        data={
            "sub": str(user.id),
            "role": user.role
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }
