import json, logging, time
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from app.ai.gemini import ask_question, evaluate
from app.database.db import connect
from app.routes.auth import current_user
from app.routes.profile import load

router = APIRouter(prefix="/api/interviews")
DAILY_LIMIT = 5  # new interviews per user in 24 hours


def track(interview_id):
    now = time.time()
    with connect() as con:
        last = con.execute("SELECT MAX(at) FROM activity WHERE interview_id=?", (interview_id,)).fetchone()[0]
        # A long break counts as 10 minutes at most
        con.execute("INSERT INTO activity VALUES(?,?,?)", (interview_id, now, min(now - last, 600) if last else 0))


class Setup(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    company: str = Field("", max_length=100)
    role: str = Field(max_length=60)
    level: str = Field(max_length=30)
    type: str = Field(max_length=30)
    difficulty: str = Field(max_length=20)
    questions: int = Field(ge=1, le=10)
    language: str = Field(max_length=20)
    jd: str = Field("", max_length=5000)


class Answer(BaseModel):
    number: int
    answer: str = Field(min_length=1, max_length=5000)


def generate(config, history):
    try:
        return ask_question(config, history)
    except Exception as e:
        logging.exception("Question generation failed")
        raise HTTPException(502, "The AI is busy right now. Please try again in a minute.") from e


@router.post("")
def start(setup: Setup, user=Depends(current_user)):
    with connect() as con:
        used = con.execute("SELECT COUNT(*) FROM interviews i WHERE i.user_id=? AND (SELECT MIN(at) FROM activity WHERE interview_id=i.id)>?", (user["id"], time.time() - 86400)).fetchone()[0]
    if used >= DAILY_LIMIT:
        raise HTTPException(429, f"You can start {DAILY_LIMIT} interviews a day. Please try again later.")
    profile = load(user["id"])
    config = setup.model_dump() | {k: profile[k] for k in ("college", "degree", "skills", "resume")}
    question = generate(config, [])
    history = [{"question": question, "answer": None}]
    with connect() as con:
        cur = con.execute("INSERT INTO interviews(user_id,config,history) VALUES(?,?,?) RETURNING id", (user["id"], json.dumps(config), json.dumps(history)))
        interview_id = cur.fetchone()[0]
    track(interview_id)
    return {"id": interview_id, "number": 1, "total": setup.questions, "question": question}


@router.post("/{interview_id}/answer")
def answer(interview_id: int, data: Answer, user=Depends(current_user)):
    if not data.answer.strip():
        raise HTTPException(400, "Write an answer first")
    with connect() as con:
        row = con.execute("SELECT config,history FROM interviews WHERE id=? AND user_id=?", (interview_id, user["id"])).fetchone()
    if not row:
        raise HTTPException(404, "Interview not found")
    config, history = json.loads(row[0]), json.loads(row[1])
    if data.number != len(history) or history[-1]["answer"] is not None:
        raise HTTPException(409, "This question was already answered")
    history[-1]["answer"] = data.answer.strip()
    done = len(history) >= config["questions"]
    question = None if done else generate(config, history)
    if not done:
        history.append({"question": question, "answer": None})
    with connect() as con:
        con.execute("UPDATE interviews SET history=? WHERE id=?", (json.dumps(history), interview_id))
    track(interview_id)
    return {"id": interview_id, "number": len(history), "total": config["questions"], "question": question, "done": done}


@router.post("/{interview_id}/report")
def report(interview_id: int, user=Depends(current_user)):
    with connect() as con:
        row = con.execute("SELECT config,history FROM interviews WHERE id=? AND user_id=?", (interview_id, user["id"])).fetchone()
        saved = con.execute("SELECT report FROM reports WHERE interview_id=?", (interview_id,)).fetchone()
    if not row:
        raise HTTPException(404, "Interview not found")
    if saved:
        return json.loads(saved[0])
    config, history = json.loads(row[0]), json.loads(row[1])
    # Only a finished interview is scored, so the saved report never goes stale
    if len(history) < config["questions"] or history[-1]["answer"] is None:
        raise HTTPException(409, "Finish the interview first")
    try:
        result = evaluate(config, history)
    except Exception as e:
        logging.exception("Evaluation failed")
        raise HTTPException(502, "Could not score the interview. Please try again.") from e
    for item, turn in zip(result["items"], history):
        item.update(turn)
    result["language"] = config["language"]
    result["overall"] = round(sum(i["score"] for i in result["items"]) * 10 / len(history))
    with connect() as con:
        con.execute("INSERT INTO reports VALUES(?,?) ON CONFLICT (interview_id) DO UPDATE SET report=excluded.report", (interview_id, json.dumps(result)))
    return result


@router.post("/history")
def past(user=Depends(current_user)):
    with connect() as con:
        rows = con.execute("SELECT i.id,i.config,r.report,i.history FROM interviews i LEFT JOIN reports r ON r.interview_id=i.id WHERE i.user_id=? ORDER BY i.id DESC", (user["id"],)).fetchall()
    with connect() as con:
        activity = con.execute("SELECT a.interview_id,a.at,a.seconds FROM activity a JOIN interviews i ON i.id=a.interview_id WHERE i.user_id=?", (user["id"],)).fetchall()
    out = []
    for id_, config, report, history in rows:
        config, history = json.loads(config), json.loads(history)
        finished = len(history) >= config["questions"] and history[-1]["answer"] is not None
        out.append({"id": id_, "role": config["role"], "type": config["type"], "finished": finished, "times": [a[1] for a in activity if a[0] == id_], "seconds": sum(a[2] for a in activity if a[0] == id_), "score": json.loads(report)["overall"] if report else None})
    return out
