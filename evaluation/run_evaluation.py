import json
import os
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

# Configuration
BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_PATH = BASE_DIR / "evaluation" / "dataset.json"
RESULTS_PATH = BASE_DIR / "evaluation" / "results.json"

API_URL = os.getenv(
    "SAMPEDIA_API_URL",
    "http://127.0.0.1:8000"
).rstrip("/")

CHAT_ENDPOINT = f"{API_URL}/chat"

REQUEST_DELAY = 3.2

# Load Eval dataset
with open(DATASET_PATH, "r", encoding="utf-8") as file:
    dataset = json.load(file)

print(f"Loaded {len(dataset)} evaluation questions.")
print(f"API endpoint: {CHAT_ENDPOINT}")

# Send on question and capture its response
def ask_sampedia(question: str) -> str:
    payload = {
        "message": question
    }

    request = Request(
        CHAT_ENDPOINT,
        data = json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST"
    )

    answer = ""

    with urlopen(request, timeout=100) as response:
        for raw_line in response:
            line = raw_line.decode("utf-8").strip()

            if not line.startswith("data: "):
                continue

            event = json.loads(line[6:])

            if event.get("error"):
                raise RuntimeError(event["error"])

            if event.get("token"):
                answer += event["token"]

            if event.get("done"):
                break
    return answer

# Save Results
results = {
    "metadata": {
        "created_at": datetime.now(timezone.utc).isoformat(),
        "api_url": API_URL,
        "total_questions": len(dataset)
    },
    "results": []
}

def save_results():
    with open(RESULTS_PATH, "w", encoding="utf-8") as file:
        json.dump(results, file, indent=2, ensure_ascii=False)

# Execute Evaluation
for index, test in enumerate(dataset, start=1):
    question = test["question"]
    
    print(f"\n[{index}/{len(dataset)}] {test['id']}: {question}")

    start_time = time.perf_counter()

    result = {
        "id": test["id"],
        "category": test["category"],
        "question": question,
        "expected_facts": test["expected_facts"],
        "answer": "",
        "status": "failed",
        "duration_seconds": None,
        "error": None
    }

    try:
        answer = ask_sampedia(question)

        result["answer"] = answer
        result["status"] = "completed" if answer.strip() else "empty"

        print(f"Answer: {answer[:180]}...")

    except HTTPError as error:
        result["error"] = f"HTTP {error.code}: {error.reason}"
        print(f"Request Failed: {result["error"]}")

    except (URLError, TimeoutError, RuntimeError, ValueError) as error:
        result["error"] = str(error)
        print(f"Request Failed: {result["error"]}")

    except Exception as error:
        result["error"] = f"{type(error).__name__}: {error}"
        print(f"Unexpected Error: {result["error"]}")

    result["duration_seconds"] = round(
        time.perf_counter() - start_time, 2
    )

    results["results"].append(result)

    # Save after every question so completed work is preserved.
    save_results()

    print(f"Status: {result["status"]}")
    print(f"Time: {result['duration_seconds']} seconds")

    if index < len(dataset):
        time.sleep(REQUEST_DELAY)

# Final Summary

completed = sum(
    item["status"] == "completed"
    for item in results["results"]
)

failed = sum(
    item["status"] == "failed"
    for item in results["results"]
)

empty = sum(
    item["status"] == "empty"
    for item in results["results"]
)

print("\n============ EVALUATION SUMMARY ============")
print(f"Total questions : {len(dataset)}")
print(f"Completed : {completed}")
print(f"Failed : {failed}")
print(f"Empty Answers : {empty}")
print(f"Results saved : {RESULTS_PATH}")
print("==============================================")