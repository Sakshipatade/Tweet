
# Tweet – Social Networking Web Application

A RESTful social networking API built with **Python, FastAPI, and PostgreSQL**. Tweet allows users to register, authenticate, manage profiles, publish posts, and interact through comments.

**Live Demo:**[Live](https://tweetweb.netlify.app/)
**Live API Documentation:** [Swagger UI](https://tweet-fqqd.onrender.com/docs)
**Alternative Documentation:** [ReDoc](https://tweet-fqqd.onrender.com/redoc)

## Tech Stack

- **Language:** Python
- **Framework:** FastAPI
- **Database:** PostgreSQL
- **ORM:** SQLAlchemy
- **Migrations:** Alembic
- **Validation:** Pydantic
- **Authentication:** Bearer Token Authentication
- **Password Hashing:** Argon2 (pwdlib)
- **Database Driver:** Psycopg 3

## Features

- **User Management:** User registration, profile retrieval, and profile updates.
- **Authentication:** Secure login and password hashing using Argon2.
- **Session Management:** Bearer token authentication with session tracking, expiration, and revocation.
- **Post Management:** Create, retrieve, update, and delete posts.
- **Comment Management:** Add, view, update, and delete comments.
- **Database Relationships:** Relational models with primary keys, foreign keys, and constraints.
- **Database Migrations:** Schema version control using Alembic.
- **Protected Routes:** Authentication-based access control for user operations.

## Run Locally

### 1. Clone the Repository

```bash
git clone https://github.com/Sakshipatade/Tweet.git
cd Tweet
```

### 2. Install Dependencies

Make sure you have Python 3.12+ and [uv](https://docs.astral.sh/uv/) installed.

```bash
uv sync
```

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```env
DATABASE_URL=postgresql+psycopg://username:password@localhost:5432/tweet_db
```

Replace the username, password, and database details with your PostgreSQL credentials.

### 4. Run Database Migrations

```bash
uv run alembic upgrade head
```

### 5. Start the Application

```bash
uv run uvicorn tweet.main:app --reload
```

The API will be available at:

```text
http://127.0.0.1:8000
```

## API Documentation

Once the application is running, explore and test the endpoints using:

- **Swagger UI:** [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **ReDoc:** [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)

You can also explore the deployed API:

- **Live Swagger UI:** [https://tweet-fqqd.onrender.com/docs](https://tweet-fqqd.onrender.com/docs)
- **Live ReDoc:** [https://tweet-fqqd.onrender.com/redoc](https://tweet-fqqd.onrender.com/redoc)

## Repository

[GitHub – Tweet](https://github.com/Sakshipatade/Tweet)
