
from pydantic import BaseModel, ConfigDict, model_validator


class UserCreate(BaseModel):
    username: str
    password: str


class UserUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    username: str
    current_password: str
    new_password: str


class UserPatch(BaseModel):
    model_config = ConfigDict(extra="forbid")

    username: str | None = None
    current_password: str | None = None
    new_password: str | None = None

    @model_validator(mode="after")
    def validate_password_fields(self):
        if self.current_password and not self.new_password:
            raise ValueError("New password is required")

        if self.new_password and not self.current_password:
            raise ValueError("Current password is required")

        return self


class UserResponse(BaseModel):
    user_id: int
    username: str


class UserPriviledgeResponse(BaseModel):
    user_id: int
    username: str
