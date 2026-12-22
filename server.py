"""FastAPI server for the AI Video Assistant UI.
Save your pipeline file as main.py next to this file (it must define run_pipeline).
Run:  uvicorn server:app      then open http://127.0.0.1:8000
"""
import os, shutil, tempfile, uuid
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from main import run_pipeline
from core.rag_engine import ask_question

app = FastAPI()
CHAINS = {}  # session id -> rag_chain (in memory)


def text(x):
    """Pipeline results may be a string or a list; the UI wants text."""
    if isinstance(x, (list, tuple)):
        return "\n".join(f"- {i}" for i in x)
    return str(x or "")


@app.post("/api/process")
def process(source: str = Form(""), language: str = Form("english"), file: UploadFile = File(None)):
    path, tmp = source.strip(), None
    if file is not None and file.filename:
        tmp = tempfile.mkdtemp()
        path = os.path.join(tmp, os.path.basename(file.filename))
        with open(path, "wb") as f:
            shutil.copyfileobj(file.file, f)
    if not path:
        raise HTTPException(400, "Add a YouTube link or upload a file.")

    # YouTube blocks Render's server, so allow links only outside Render
    if path.startswith(("http://", "https://")) and os.getenv("RENDER"):
        raise HTTPException(
            400,
            "YouTube links don't work on this hosted demo because YouTube "
            "blocks the server. Please upload an audio or video file instead.",
        )

    try:
        r = run_pipeline(path, language)
    except Exception as e:
        raise HTTPException(500, str(e))
    finally:
        if tmp:
            shutil.rmtree(tmp, ignore_errors=True)
    sid = uuid.uuid4().hex
    CHAINS[sid] = r["rag_chain"]
    return {
        "session": sid,
        "title": text(r["title"]),
        "summary": text(r["summary"]),
        "action_items": text(r["action_items"]),
        "key_decisions": text(r["key_decisions"]),
        "open_questions": text(r["open_questions"]),
        "transcript": text(r["transcript"]),
    }


class Q(BaseModel):
    session: str
    question: str


@app.post("/api/chat")
def chat(body: Q):
    chain = CHAINS.get(body.session)
    if chain is None:
        raise HTTPException(404, "Session expired. Process the video again.")
    try:
        return {"answer": text(ask_question(chain, body.question.strip()))}
    except Exception as e:
        raise HTTPException(500, str(e))


app.mount("/", StaticFiles(directory="static", html=True), name="static")