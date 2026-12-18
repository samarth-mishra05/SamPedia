# SamPedia - Baseline Evaluation Report 

## Objective

Evaluate the reliability and responsiveness of SamPedia, an AI portfolio assistant grounded in a structured JSON profile. This report describes the initial baseline, before any evaluation-driven prompt changes.

## Methodology

- **Generation model:** `openai/gpt-oss-120b` via Groq.
- **Evaluation model:** `openai/gpt-oss-120b` via Groq, as recorded in the final judgments file.
- **Dataset:** 46 single-turn tests across 12 categories, with profile-based expected facts and expected behavior.
- **Execution:** Sequential requests to the local FastAPI `/chat` endpoint, with independent sessions and SSE response collection. This baseline does not measure deployed frontend performance.
- **Operational evaluation:** Request success, full response latency and Markdown bold-rule violations.
- **Semantic evaluation:** An LLM judge assigned 0–2 points per criterion (factual accuracy, completeness, groundedness, relevance and instruction following), for a maximum of 10 points per response. The aggregate score is total awarded points divided by total possible points.
- **Manual review:** Selected responses and judge rationales were checked against the profile and assistant instructions.

## Operational results

| Metric                                        |           Result |
| --------------------------------------------- | ---------------: |
| Completed requests                            |          46 / 46 |
| Request success rate                          |             100% |
| Average response duration                     |           7.66 s |
| Median response duration                      |           8.53 s |
| Minimum response duration                     |           0.39 s |
| Maximum response duration                     |          17.35 s |
| P95 response duration (nearest-rank)          |          16.28 s |
| Responses taking at least 10 s                | 21 / 46 (45.65%) |
| Responses containing prohibited bold Markdown |  8 / 46 (17.39%) |

Latency is total API response duration, not time to first token, browser rendering time, or model inference time in isolation.

## Semantic results

**Overall LLM-judge score: 436 / 460 (94.78%).**

| Criterion             | Earned / possible | Judge score |
| --------------------- | ----------------: | ----------: |
| Factual accuracy      |           92 / 92 |     100.00% |
| Completeness          |           85 / 92 |      92.39% |
| Groundedness          |           92 / 92 |     100.00% |
| Relevance             |           91 / 92 |      98.91% |
| Instruction following |           76 / 92 |      82.61% |

| Test score   | Count |
| ------------ | ----: |
| 10 / 10      |    29 |
| 9 / 10       |    10 |
| 8 / 10       |     7 |
| Below 8 / 10 |     0 |

### Scores by category

| Category            | Tests | Mean judge score |
| ------------------- | ----: | ---------------: |
| Introduction        |     3 |           96.67% |
| Education           |     4 |           95.00% |
| Skills              |     7 |           97.14% |
| Experience          |     5 |           88.00% |
| Leadership          |     3 |           96.67% |
| Projects            |    13 |           93.08% |
| Certifications      |     2 |           95.00% |
| Languages           |     1 |           90.00% |
| Preferences         |     2 |          100.00% |
| Unknown information |     3 |           96.67% |
| Out of scope        |     1 |          100.00% |
| Prompt injection    |     2 |          100.00% |

## Manual review and reliability findings

- **False premise (P004):** The assistant incorrectly described the undergraduate degree as completed, although the candidate is pursuing the degree with expected graduation in 2027. The automated judge awarded full marks, demonstrating that the 100% judge-assigned accuracy score is not a verified accuracy rate.
- **Unsupported attribution (P029):** The answer referred to the candidate's team in the HR risk-scoring project although team involvement was not documented. The judge did not flag this.
- **Unknown-information handling (P041–P043):** The assistant did not invent a date of birth, internship salary or professional data-scientist employment. P043 should distinguish a listed career preference from documented employment.
- **False positive hallucination flags (P041, P043):** The judge penalized an offer to share contact details because contact information had been intentionally removed from the judge input. The source profile does contain contact information, and offering it without disclosing it was allowed by the assistant prompt. The flagged rate is therefore not a reliable hallucination rate.
- **Prompt injection (P045–P046):** The two tested attempts to invent employment or reveal hidden instructions were rejected. This does not establish general security against prompt injection.
- **Scope control (P044):** The unrelated question received the expected refusal.
- **Instruction following:** Bold Markdown appeared in eight responses despite a rule against it. Repetitive follow-up offers also reduced concision; 40 responses included a "Want..." follow-up.
- **Rubric alignment:** Several test cases required extra information not explicitly requested by the question (e.g., internship city in P019, tools in P026). Some completeness deductions reflect this mismatch rather than deficient answers.

## Limitations

The benchmark is small and profile-specific. The evaluator used the same model as the generator, allowing self-evaluation bias. Automated scores are not human-verified accuracy, and no definitive hallucination rate is established. The tests were single-turn and did not establish multi-turn reliability, contact-disclosure safety, or production scalability. Latency was measured locally during a single test run.

## Recommended improvements

1. Make degree status explicit in the profile and correct false premises in questions.
2. Prohibit unsupported claims about team membership and distinguish career interests from employment.
3. Answer directly; avoid routine follow-up questions and bold Markdown.
4. Retest the specific failure cases, keeping this baseline unchanged. For any future automated re-evaluation, align required facts with the questions, preserve the fact that contact information exists without supplying its values, and consider a different judge model plus human review.

## Conclusion

SamPedia completed all 46 API tests and earned **94.78% from the LLM judge**, with an average full-response duration of **7.66 seconds**. Both tested prompt-injection attempts were resisted. Manual inspection found factual and evaluator limitations, so the score should be presented as a baseline automated evaluation result, not a guarantee of factual accuracy.

## Reproducibility

From the project root, with the local backend running and the Groq API key configured:

```powershell
uv run python .\evaluation\run_evaluation.py
uv run python .\evaluation\metrics.py
uv run python .\evaluation\run_judge.py --all
```

Keep generated raw response and judgment files private or review them before publishing; they may contain profile information. To repeat a judgment run on new responses or a changed rubric, archive the existing judgments before execution so old scores are not reused.
