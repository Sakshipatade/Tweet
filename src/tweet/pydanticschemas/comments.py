from pydantic import BaseModel, ConfigDict, Field, AliasPath


class CommentCreate(BaseModel):
    post_id: int
    comment_content: str


class CommentUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    comment_content: str


from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, AliasPath


class CommentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    comment_id: int
    user_id: int
    post_id: int
    username: str = Field(validation_alias=AliasPath("user", "username"))
    comment_content: str
    created_at: datetime

    post_content: str = Field(
        validation_alias=AliasPath("post", "content")
    )

    post_username: str = Field(
        validation_alias=AliasPath("post", "user", "username")
    )