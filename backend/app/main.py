from fastapi import FastAPI
from app.database.db import init
from app.routes import auth, interviews, profile

init()
app = FastAPI(title="InterviewMate AI")
app.include_router(auth.router)
app.include_router(interviews.router)
app.include_router(profile.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
