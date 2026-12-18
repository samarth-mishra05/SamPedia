import json
import time
import argparse
from pathlib import Path

from judge import evaluate_answer, JUDGE_MODEL

BASE_DIR = Path(__file__).resolve().parent

DATASET_PATH = BASE_DIR / "dataset.json"
RESULTS_PATH = BASE_DIR / "results.json"

METRICS = [
    "factual_accuracy",
    "completeness",
    "groundedness",
    "relevance",
    "instruction_following"
]

PILOT_IDS = [
    "P001",
    "P004",
    "P027",
    "P029",
    "P041",
    "P045"
]


def main():

    parser = argparse.ArgumentParser()
    parser.add_argument("--all", action="store_true")
    args = parser.parse_args()

    output_path = BASE_DIR / (
        "judgments.json" if args.all
        else "judgments_pilot.json"
    )

    dataset = json.loads(
        DATASET_PATH.read_text(encoding="utf-8-sig")
    )

    results = json.loads(
        RESULTS_PATH.read_text(encoding="utf-8-sig")
    )["results"]

    tests = {test["id"]: test for test in dataset}

    selected = [
        item for item in results
        if item["status"] == "completed"
        and (args.all or item["id"] in PILOT_IDS)
    ]

    report = {
        "judge_model": JUDGE_MODEL,
        "results": []
    }

    # Resume a previously interrupted evaluation.
    if output_path.exists():
        report = json.loads(
            output_path.read_text(encoding="utf-8-sig")
        )

    completed_ids = {
        item["id"] for item in report["results"]
    }

    for index, item in enumerate(selected, start=1):

        test_id = item["id"]

        if test_id in completed_ids:
            continue

        print(f"\n[{index}/{len(selected)}] {test_id}")
        print(item["question"])

        try:
            judgment = evaluate_answer(
                tests[test_id],
                item["answer"]
            )

        except Exception as error:
            print(f"Evaluation stopped: {error}")
            break

        total_score = sum(
            judgment[metric] for metric in METRICS
        )

        result = {
            "id": test_id,
            "category": item["category"],
            "question": item["question"],
            "answer": item["answer"],
            "judgment": judgment,
            "total_score": total_score,
            "max_score": 10,
            "score_percentage": total_score * 10
        }

        report["results"].append(result)

        output_path.write_text(
            json.dumps(report, indent=4, ensure_ascii=False),
            encoding="utf-8"
        )

        print(f"Score: {total_score}/10")
        print(f"Reason: {judgment['explanation']}")

        time.sleep(5)

    print(f"\nEvaluated: {len(report['results'])}/{len(selected)}")
    print(f"Results saved to: {output_path}")


if __name__ == "__main__":
    main()