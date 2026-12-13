import json
import httpx

BASE = "http://127.0.0.1:8000"
session_id  = None

while True:
    msg = input("\nYou: ").strip()
    if msg.lower() in ("exit", "quit"):
        break
    if not msg:
        continue
    print("SamPedia: ", end="", flush=True)
    with httpx.stream("POST", f"{BASE}/chat", json={"message": msg, "session_id": session_id}, timeout=60
                      ) as r:
        if r.status_code != 200:
            print(f"[HTTP {r.status_code}] {r.read().decode()}")
            continue
        for line in r.iter_lines():
            if not line.startswith("data: "):
                continue
            data = json.loads(line[6:])
            if "session_id" in data:
                session_id = data["session_id"]
            elif "token" in data:
                print(data["token"], end="", flush=True)
            elif "error" in data:
                print(f"[{data["error"]}]")
print()