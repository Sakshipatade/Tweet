from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from tweet.routers import users,posts,comments,auth

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:8000",
        "https://tweetweb.netlify.app"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(users.router, tags=["Users"], prefix= "/users")
app.include_router(posts.router, tags=["Posts"])
app.include_router(comments.router, tags=["Comments"])
app.include_router(auth.router, tags=["Authentication"], prefix="/auth")
