from fastapi import APIRouter, status, HTTPException, Depends
from fastapi.responses import JSONResponse
from tweet.routers.auth import getCurrentUser
from tweet.pydanticschemas.users import UserCreate, UserUpdate, UserResponse, UserPatch, UserPriviledgeResponse
from tweet.security import hashPassword, verifyPassword

from sqlalchemy import select,update
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from tweet.database import get_db
from tweet.models.user import User
from tweet.models.session import UserSession

from typing import Annotated

router = APIRouter()

dbSession = Annotated[Session, Depends(get_db)]

# create a new user
@router.post("")
def createUser(user:UserCreate, db:dbSession):
    try:
        existing_user = db.scalar(select(User).where(User.username==user.username))
    except SQLAlchemyError as exc:
        raise HTTPException(detail="Failed to check username", status_code=status.HTTP_500_INTERNAL_SERVER_ERROR)from exc
    
    if existing_user:
        raise HTTPException(detail="User already exists!", status_code=status.HTTP_409_CONFLICT)

    new_user = User(
        username = user.username,
        password = hashPassword(user.password))

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(detail='failed to create user', status_code=status.HTTP_500_INTERNAL_SERVER_ERROR)from exc
    
    return JSONResponse(content="User created successfully", status_code=status.HTTP_201_CREATED)


# get all other users only after you loggedIn
@router.get("", response_model = list[UserResponse])
def getUsers(db:dbSession,current_user:User|None = Depends(getCurrentUser)): 
    if current_user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail = "User is Unauthorized")

    try:
        users = db.scalars(select(User)).all()
    except SQLAlchemyError as exc:
        raise HTTPException(detail="Failed to retrive users", status_code=status.HTTP_500_INTERNAL_SERVER_ERROR)from exc
    
    return users


# getting profile of himself of the user who is logged In
@router.get("/profile", response_model=UserPriviledgeResponse)
def getProfile(current_user:User | None = Depends(getCurrentUser)):
    if current_user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail = "User is Unauthorized")
    return current_user
    # current_user = db.scalar(select(User).where(User.user_id == user.user_id))
    # return current_user
    # i comment this because getCurrentUser dependancy already retrives the logged-in user's User object from the database
    # so do not need to check the condition again


# Get/Search user by his id only after u are loggedIN 
@router.get('/{id}', response_model=UserResponse)
def getUser(id:int ,db:dbSession,current_user:User | None = Depends(getCurrentUser)):
    if current_user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail = "User is Unauthorized")

    try:
        searched_user = db.scalar(select(User).where(User.user_id==id))
    except SQLAlchemyError as exc:
        raise HTTPException(detail="Failed to retrive users", status_code=status.HTTP_500_INTERNAL_SERVER_ERROR)from exc

    if searched_user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail = "User not found..")
    
    return searched_user



# Delete user only if he is authenticated Or delete user by himself only
@router.delete('/{id}')
def deleteUser(id:int,db:dbSession, current_user:User |None = Depends(getCurrentUser)):

    if current_user is None: #None means getCurrentUser failed to return a valid user
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail = "User is Unauthorized")

    if current_user.user_id != id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail = "You are not allowed to delete the user...")

    try:
        db.delete(current_user)
        db.commit()
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(detail="Database error occurred while deleting user", status_code=status.HTTP_500_INTERNAL_SERVER_ERROR)from exc

    # # delete that user's token too
    # TOKENS[:] = [tk for tk in TOKENS if tk.get("user_id") != user_id]

    return JSONResponse(content="User deleted successfully", status_code=status.HTTP_200_OK)



# Update complete user information
@router.put("/{id}")
def updateUser(
    id: int,
    user: UserUpdate,
    db: dbSession,
    current_user: User | None = Depends(getCurrentUser)
):

    if current_user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User is Unauthorized"
        )

    if current_user.user_id != id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not allowed to modify this user."
        )

    updated_user = user.model_dump()

    # Validate username
    if not updated_user["username"].strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Username cannot be empty"
        )

    # Check username uniqueness
    if updated_user["username"] != current_user.username:
        try:
            existing_user = db.scalar(
                select(User).where(
                    User.username == updated_user["username"],
                    User.user_id != current_user.user_id
                )
            )
        except SQLAlchemyError as exc:
            raise HTTPException(
                detail="Failed to check username",
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR
            ) from exc

        if existing_user:
            raise HTTPException(
                detail="Username already exists",
                status_code=status.HTTP_409_CONFLICT
            )

    # Verify current password
    if not verifyPassword(
        user.current_password,
        current_user.password
    ):
        raise HTTPException(
            detail="Current password is incorrect",
            status_code=status.HTTP_400_BAD_REQUEST
        )

    # Check whether new password is different
    if user.current_password == user.new_password:
        raise HTTPException(
            detail="New password must be different",
            status_code=status.HTTP_400_BAD_REQUEST
        )

    # Check whether anything changed
    if updated_user["username"] == current_user.username:
        raise HTTPException(
            detail="No changes detected",
            status_code=status.HTTP_400_BAD_REQUEST
        )

    # Update username and password
    current_user.username = updated_user["username"]
    current_user.password = hashPassword(user.new_password)

    try:
        # Revoke all active sessions
        db.execute(
            update(UserSession)
            .where(
                UserSession.user_id == current_user.user_id,
                UserSession.is_revoked.is_(False)
            )
            .values(is_revoked=True)
        )

        db.commit()
        db.refresh(current_user)

    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(
            detail="Failed to update user",
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR
        ) from exc

    return JSONResponse(
        content="User record updated successfully.",
        status_code=status.HTTP_200_OK
    )


# Update only the fields provided by the logged-in user
@router.patch("/{id}")
def updateSpecificField(
    id: int,
    user: UserPatch,
    db: dbSession,
    current_user: User | None = Depends(getCurrentUser)
):

    if current_user is None:
        raise HTTPException(
            detail="User is not authorized",
            status_code=status.HTTP_401_UNAUTHORIZED
        )

    if current_user.user_id != id:
        raise HTTPException(
            detail="You are not allowed to update this.",
            status_code=status.HTTP_403_FORBIDDEN
        )

    updated_user = user.model_dump(exclude_unset=True)

    if not updated_user:
        raise HTTPException(
            detail="No fields provided to update",
            status_code=status.HTTP_400_BAD_REQUEST
        )

    # Validate username
    if "username" in updated_user:
        username = updated_user["username"]

        if not username.strip():
            raise HTTPException(
                detail="Username cannot be empty",
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT
            )

        if username == current_user.username:
            updated_user.pop("username")

        else:
            try:
                existing_user = db.scalar(
                    select(User).where(
                        User.username == username,
                        User.user_id != current_user.user_id
                    )
                )
            except SQLAlchemyError as exc:
                raise HTTPException(
                    detail="Failed to check username",
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR
                ) from exc

            if existing_user:
                raise HTTPException(
                    detail="Username already exists",
                    status_code=status.HTTP_409_CONFLICT
                )

    # Validate and update password
    password_changed = False

    if "current_password" in updated_user or "new_password" in updated_user:

        current_password = updated_user.get("current_password")
        new_password = updated_user.get("new_password")

        if not current_password or not new_password:
            raise HTTPException(
                detail="Both current and new passwords are required",
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT
            )

        if not verifyPassword(current_password, current_user.password):
            raise HTTPException(
                detail="Current password is incorrect",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        if current_password == new_password:
            raise HTTPException(
                detail="New password must be different from current password",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        updated_user["password"] = hashPassword(new_password)
        password_changed = True

        updated_user.pop("current_password")
        updated_user.pop("new_password")

    if not updated_user:
        raise HTTPException(
            detail="No changes detected",
            status_code=status.HTTP_400_BAD_REQUEST
        )

    # Update SQLAlchemy object
    for field, value in updated_user.items():
        setattr(current_user, field, value)

    try:
        # Revoke existing sessions after password change
        if password_changed:
            db.execute(
                update(UserSession)
                .where(
                    UserSession.user_id == current_user.user_id,
                    UserSession.is_revoked.is_(False)
                )
                .values(is_revoked=True)
            )

        db.commit()
        db.refresh(current_user)

    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(
            detail="Failed to update user",
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR
        ) from exc

    return JSONResponse(
        content="User updated successfully",
        status_code=status.HTTP_200_OK
    )

    