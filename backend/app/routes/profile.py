import base64, io
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from pypdf import PdfReader
from app.database.db import connect
from app.routes.auth import current_user

router = APIRouter(prefix="/api/profile")


class Details(BaseModel):
    college: str = Field("", max_length=150)
    degree: str = Field("", max_length=100)
    skills: str = Field("", max_length=500)


class Resume(BaseModel):
    file: str = Field(max_length=3_000_000)


def load(user_id):
    with connect() as con:
        row = con.execute("SELECT u.name,u.email,p.college,p.degree,p.skills,p.resume FROM users u LEFT JOIN profiles p ON p.user_id=u.id WHERE u.id=?", (user_id,)).fetchone()
    return dict(zip(("name", "email", "college", "degree", "skills", "resume"), (x or "" for x in row)))


def store(user_id, **values):
    with connect() as con:
        con.execute("INSERT INTO profiles VALUES(?,'','','','') ON CONFLICT (user_id) DO NOTHING", (user_id,))
        for column, value in values.items():  # column names come from our own code only
            con.execute(f"UPDATE profiles SET {column}=? WHERE user_id=?", (value, user_id))


@router.post("")
def get(user=Depends(current_user)):
    data = load(user["id"])
    data["resume"] = bool(data["resume"])
    return data


@router.post("/save")
def save(details: Details, user=Depends(current_user)):
    store(user["id"], **details.model_dump())
    return {"ok": True}


def pdf_text(encoded):
    try:
        pages = PdfReader(io.BytesIO(base64.b64decode(encoded))).pages
        text = "\n".join(p.extract_text() or "" for p in pages[:5]).strip()
    except Exception:
        raise HTTPException(400, "Could not read this PDF")
    if not text:
        raise HTTPException(400, "No text found. Upload a text PDF, not a scanned image")
    return text


@router.post("/resume")
def resume(data: Resume, user=Depends(current_user)):
    store(user["id"], resume=pdf_text(data.file)[:8000])
    return {"ok": True}


@router.post("/jd")
def job_description(data: Resume, user=Depends(current_user)):
    return {"text": pdf_text(data.file)[:5000]}
