import json
import math
from pathlib import Path
from statistics import mean, median

BASE_DIR = Path(__file__).resolve().parent
RESULTS_PATH = BASE_DIR / "results.json"
METRICS_PATH = BASE_DIR / "metrics.json"

def calculate_metrics(results: list) -> dict:

    total = len(results)

    completed = [
        item for item in results
        if item["status"] == "completed" 
        and item["answer"].strip()
    ]

    durations = [
        item["duration_seconds"]
        for item in completed
        if item["duration_seconds"] is not None
    ]

    durations.sort()

    p95 = (
        durations[math.ceil(0.95 * len(durations)) - 1]
        if durations else None
    )

    return {
        "total_tests": total,
        "completed_tests": len(completed),
        "unsuccessful_test": total - len(completed),

        "success_rate": round(
            len(completed) / total * 100, 2
        ) if total else 0,

        "latency": {
            "average_seconds": round(mean(durations), 2) if durations else None,
            "median_seconds": round(median(durations), 2) if durations else None,
            "min_seconds": min(durations) if durations else None,
            "max_seconds": max(durations) if durations else None,
            "p95_seconds": p95
        },

        "formatting": {
            "bold_markdown_violations": sum(
                "**" in item["answer"]
                for item in completed
            )
        }
    }

def main():

    with open(RESULTS_PATH, encoding="utf-8") as file:
        data = json.load(file)

    metrics = calculate_metrics(data["results"])

    with open(METRICS_PATH, "w", encoding="utf-8") as file:
        json.dump(metrics, file, indent=4)

    print(json.dumps(metrics, indent=4))


if __name__ == "__main__":
    main()