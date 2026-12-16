from datetime import datetime
from pydantic import BaseModel, ConfigDict, AliasPath, Field

class PostCreate(BaseModel):
    content:str 

class PostUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    content:str

class PostResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    post_id: int
    user_id: int
    username: str = Field(validation_alias=AliasPath("user", "username"))
    content: str
    created_at: datetime
    updated_at: datetime

class PaginatedPostsResponse(BaseModel):
    posts: list[PostResponse]
    total_posts: int
    page: int
    page_size: int
    total_pages: int