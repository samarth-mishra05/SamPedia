import json
import logging
import os
import time
import uuid
from collections import OrderedDict, defaultdict, deque

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from sampedia import client, MODEL, SYSTEM_PROMPT

logging.basicConfig(level=logging.INFO)
app = FastAPI(title="SamPedia API")

origins = os.getenv(
    "ALLOWED_ORIGINS", 
    "http://localhost:5173"
).split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"]
)

MAX_SESSIONS = 200
MAX_HISTORY = 20        # messages kept per session
RATE_LIMIT = 20         # requests per IP
WINDOW = 60             # seconds

sessions: "OrderedDict[str, list]" = OrderedDict()
hits: "dict[str, deque]" = defaultdict(deque)

class ChatRequest(BaseModel):
    message : str = Field(min_length=1, max_length=1000)
    session_id : str | None=None

def check_rate_limit(ip : str)->None:
    now = time.time()
    q = hits[ip]
    while q and now - q[0] > WINDOW:
        q.popleft()
    if len(q) >= RATE_LIMIT:
        raise HTTPException(status_code=429, detail="Too many requests. Please wait a minute")
    q.append(now)

def get_session(session_id : str | None):
    if session_id and session_id in sessions:
        sessions.move_to_end(session_id)
        return session_id, sessions[session_id]
    new_id = uuid.uuid4().hex
    sessions[new_id] = []
    if len(sessions) > MAX_SESSIONS:
        sessions.popitem(last=False)        #drop the least recently used
    return new_id, sessions[new_id]

def sse(payload: dict) -> str:
    return f"data: {json.dumps(payload)}\n\n"

@app.get("/health")
def health():
    return {"status":"ok"}

@app.post("/chat")
def chat(req: ChatRequest, request: Request):
    ip = request.client.host if request.client else "unknown"
    check_rate_limit(ip)

    session_id, history = get_session(req.session_id)
    user_msg = {
        "role":"user",
        "content":req.message.strip()
    }
    messages = [{
            "role":"system",
            "content":SYSTEM_PROMPT
        }] + history[-MAX_HISTORY:]+[user_msg]

    def event_stream():
        yield sse({"session_id":session_id})
        reply = ""
        try:
            stream = client.chat.completions.create(
                model=MODEL,
                messages=messages,
                temperature=0.3,
                stream=True
            )
            for chunk in stream:
                if not chunk.choices:
                    continue
                piece = chunk.choices[0].delta.content
                if piece:
                    reply += piece
                    yield sse({"token":piece})
        except Exception:
            logging.exception("LLM call failed")
            yield sse({"error":"The assistant is unavailable right now. Please try again."})
            return

        history.append(user_msg)
        history.append({"role":"assistant","content":reply})
        del history[:-MAX_HISTORY]
        yield sse({"done": True})

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={"Cache-Control":"no-cache", "X-Accel-Buffering":"no"},
    )