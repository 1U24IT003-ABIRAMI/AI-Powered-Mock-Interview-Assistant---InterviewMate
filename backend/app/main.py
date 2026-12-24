from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse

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


# Show the website pages from the same server
DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"


@app.get("/{path:path}")
def website(path: str):
    if path.startswith("api/"):
        raise HTTPException(status_code=404)
    file = (DIST / path).resolve()
    if file.is_file() and file.is_relative_to(DIST):
        return FileResponse(file)
    return FileResponse(DIST / "index.html")