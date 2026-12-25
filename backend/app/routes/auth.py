import hashlib, hmac, os, secrets, time
from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel, Field
from app.database.db import Duplicate, connect

router = APIRouter(prefix="/api/auth")


class Login(BaseModel):
    email: str = Field(min_length=3, max_length=120)
    password: str = Field(min_length=8, max_length=100)


class Signup(Login):
    name: str = Field(min_length=1, max_length=80)


def digest(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 600_000)


def new_session(user_id):
    token = secrets.token_urlsafe(32)
    with connect() as con:
        con.execute("INSERT INTO sessions VALUES(?,?,?)", (token, user_id, time.time() + 7 * 86400))
    return {"token": token}


@router.post("/signup")
def signup(data: Signup):
    salt = os.urandom(16)
    try:
        with connect() as con:
            cur = con.execute("INSERT INTO users(name,email,salt,hash) VALUES(?,?,?,?) RETURNING id", (data.name, data.email.lower(), salt, digest(data.password, salt)))
            user_id = cur.fetchone()[0]
    except Duplicate:
        raise HTTPException(409, "This email already has an account")
    return new_session(user_id)


@router.post("/login")
def login(data: Login):
    with connect() as con:
        row = con.execute("SELECT id,salt,hash FROM users WHERE email=?", (data.email.lower(),)).fetchone()
    if not row or not hmac.compare_digest(row[2], digest(data.password, row[1])):
        raise HTTPException(401, "Wrong email or password")
    return new_session(row[0])


def current_user(authorization: str = Header("")):
    with connect() as con:
        row = con.execute("SELECT user_id FROM sessions WHERE token=? AND expires>?", (authorization.removeprefix("Bearer "), time.time())).fetchone()
    if not row:
        raise HTTPException(401, "Please log in again")
    return {"id": row[0]}
