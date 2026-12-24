
import secrets
from datetime import datetime, timezone, timedelta
from typing import Annotated

from fastapi import APIRouter, Body, Depends, status
from fastapi.exceptions import HTTPException
from fastapi.responses import JSONResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from sqlalchemy import select, update
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from tweet.database import get_db
from tweet.models.user import User
from tweet.models.session import UserSession
from tweet.security import verifyPassword, hashToken


router = APIRouter()

dbSession = Annotated[Session, Depends(get_db)]

security = HTTPBearer(auto_error=False)


# Login
@router.post("/login")
def loginUser(
    db: dbSession,
    username: str = Body(...),
    password: str = Body(...)
):
    try:
        user = db.scalar(
            select(User).where(User.username == username)
        )
    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database failed to retrieve user"
        ) from exc

    if user is None:
        raise HTTPException(
            detail="User not found",
            status_code=status.HTTP_404_NOT_FOUND
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is inactive"
        )

    if not verifyPassword(password, user.password):
        raise HTTPException(
            detail="Invalid Password",
            status_code=status.HTTP_400_BAD_REQUEST
        )

    try:
        # Revoke previous active sessions
        db.execute(
            update(UserSession)
            .where(
                UserSession.user_id == user.user_id,
                UserSession.is_revoked.is_(False)
            )
            .values(is_revoked=True)
        )

        # Generate a secure random token
        token = secrets.token_urlsafe(32)

        # Store only the SHA-256 hash
        token_hash = hashToken(token)

        # Session expires after seven days
        expires_at = datetime.now(timezone.utc) + timedelta(days=7)

        new_session = UserSession(
            user_id=user.user_id,
            token_hash=token_hash,
            expires_at=expires_at
        )

        db.add(new_session)
        db.commit()

    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(
            detail="Failed to create login session",
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR
        ) from exc

    return JSONResponse(
        content={
            "msg": "login successful",
            "token": f"Bearer {token}"
        },
        status_code=status.HTTP_200_OK
    )


# Identifies and returns the valid session
def getCurrentSession(
    db: dbSession,
    credentials: HTTPAuthorizationCredentials | None = Depends(security)
):
    if credentials is None:
        return None

    token_id = credentials.credentials

    if not token_id:
        return None

    token_hash = hashToken(token_id)

    try:
        session = db.scalar(
            select(UserSession).where(
                UserSession.token_hash == token_hash,
                UserSession.is_revoked.is_(False),
                UserSession.expires_at > datetime.now(timezone.utc)
            )
        )

        return session

    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve authenticated session"
        ) from exc


# Identifies and returns the user associated with that session
def getCurrentUser(
    db: dbSession,
    current_session: UserSession | None = Depends(getCurrentSession)
):
    if current_session is None:
        return None

    try:
        user = db.scalar(
            select(User).where(
                User.user_id == current_session.user_id
            )
        )

        if user is None or not user.is_active:
            return None

        return user

    except SQLAlchemyError as exc:
        raise HTTPException(
            detail="Failed to retrieve authenticated user",
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR
        ) from exc


# Logout from current session
@router.post("/logout")
def logoutUser(
    db: dbSession,
    current_session: UserSession | None = Depends(getCurrentSession)
):
    if current_session is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User is Unauthorized"
        )

    try:
        current_session.is_revoked = True
        db.commit()

    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(
            detail="Failed to logout user",
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR
        ) from exc

    return JSONResponse(
        content="Logout Successful...",
        status_code=status.HTTP_200_OK
    )


# Logout from all sessions of the current user
@router.post("/logout-all")
def logoutAllSessionsOfUser(
    db: dbSession,
    current_user: User | None = Depends(getCurrentUser)
):
    if current_user is None:
        raise HTTPException(
            detail="User is unauthorized",
            status_code=status.HTTP_401_UNAUTHORIZED
        )

    try:
        result = db.execute(
            update(UserSession)
            .where(
                UserSession.user_id == current_user.user_id,
                UserSession.is_revoked.is_(False)
            )
            .values(is_revoked=True)
        )

        revoked_count = result.rowcount
        db.commit()

    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(
            detail="Failed to logout from all sessions",
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR
        ) from exc

    return JSONResponse(
        content={
            "msg": "Logout from all devices successfully",
            "revoked_sessions": revoked_count
        },
        status_code=status.HTTP_200_OK
    )
