# SamPedia — AI-Powered Portfolio Assistant

SamPedia is a full-stack, LLM-powered portfolio assistant designed for recruiters and hiring managers to interactively explore my education, technical skills, projects, certifications, and professional experience.

The application generates profile-grounded responses using GPT-OSS-120B through the Groq API, with real-time streaming, conversation management, and an automated LLM evaluation pipeline.

**[Live Demo](https://sampedia-smoky.vercel.app/)** | **[Evaluation Report](evaluation/reports/baseline_report.md)**

---

## Application Preview

### Landing Page

![SamPedia Landing Page](docs/images/landing.png)

### Chat Interface

![SamPedia Chat Interface](docs/images/chat.png)

### Live Demonstration

![SamPedia Live Demo](docs/images/demo.gif)

## Key Features

- **Profile-Grounded Responses:** Generates answers using structured profile data as its source of truth.
- **LLM Integration:** Powered by GPT-OSS-120B through the Groq API.
- **Real-Time Streaming:** Streams responses using Server-Sent Events (SSE).
- **Conversation Management:** Maintains session-based conversation history.
- **Rate Limiting:** Implements request limits and bounded session storage.
- **Prompt Engineering:** Provides grounding rules, scope control, and uncertainty handling.
- **Automated LLM Evaluation:** Evaluates responses across 46 test cases and 12 categories.
- **Cloud Deployment:** React frontend on Vercel and FastAPI backend on Render.

---

## Technology Stack

| Component         | Technologies                       |
| ----------------- | ---------------------------------- |
| Frontend          | React.js, Vite, Tailwind CSS       |
| Backend           | Python, FastAPI, Uvicorn           |
| AI Model          | OpenAI GPT-OSS-120B                |
| LLM Provider      | Groq API                           |
| Communication     | HTTP API, Server-Sent Events (SSE) |
| Data Source       | Structured JSON                    |
| AI Evaluation     | Python, Pydantic, LLM-as-a-Judge   |
| Deployment        | Render, Vercel                     |
| Development Tools | Git, GitHub, uv                    |

---

## System Architecture

```mermaid
flowchart TB
    U(["Recruiter / User"])
    F["React Frontend - Vercel"]

    subgraph BE["Backend Layer - Render"]
        direction LR
        P[("Profile JSON")] --> A["FastAPI Backend"]
        A <--> S[("Session History")]
    end

    subgraph AI["AI Inference Layer - Groq Cloud"]
        direction LR
        G["Groq API"] <--> M["GPT-OSS-120B"]
    end

    U <--> F
    F <-->|HTTP Request / SSE Response| BE
    BE <-->|Prompt / Streamed Tokens| AI

    classDef user fill:#1E293B,stroke:#94A3B8,color:#FFFFFF;
    classDef frontend fill:#172554,stroke:#60A5FA,color:#FFFFFF;
    classDef backend fill:#2E1065,stroke:#A78BFA,color:#FFFFFF;
    classDef storage fill:#064E3B,stroke:#34D399,color:#FFFFFF;
    classDef model fill:#431407,stroke:#FB923C,color:#FFFFFF;

    class U user;
    class F frontend;
    class A backend;
    class P,S storage;
    class G,M model;
style BE fill:#201833,stroke:#8B5CF6,stroke-width:1.5px,color:#C4B5FD
style AI fill:#291B14,stroke:#FB923C,stroke-width:1.5px,color:#FDBA74
```

### Application Workflow

1. The user submits a question through the React interface.
3. FastAPI validates the request and retrieves the conversation session.
4. The backend combines profile data, conversation history, and the user query.
5. Groq processes the request using GPT-OSS-120B.
6. Generated tokens are streamed to the browser using SSE.
7. The frontend progressively renders the response.

The Groq API key remains securely on the backend.

---

## LLM Evaluation Framework

SamPedia includes an automated evaluation pipeline designed to assess response quality, reliability, and performance.

The evaluation dataset consists of **46 test cases across 12 categories**, including:

- Introduction
- Education
- Technical Skills
- Professional Experience
- Leadership
- Projects
- Certifications
- Languages
- Career Preferences
- Unknown Information Handling
- Out-of-Scope Questions
- Prompt Injection Resistance

### Evaluation Pipeline

```mermaid
flowchart LR
    A[Golden Dataset] --> B[Evaluation Runner]
    B --> C[SamPedia API]
    C --> D[Captured Responses]
    D --> E[Deterministic Metrics]
    D --> F[LLM-as-a-Judge]
    E --> G[Evaluation Report]
    F --> G
```

### Baseline Evaluation Results

![SamPedia Baseline Evaluation](docs/images/evaluation.png)

| Metric                          |        Result |
| ------------------------------- | ------------: |
| Total Test Cases                |            46 |
| Successfully Completed Requests |         46/46 |
| API Request Success Rate        |          100% |
| Overall LLM-Judge Score         |        94.78% |
| Relevance                       |        98.91% |
| Completeness                    |        92.39% |
| Instruction Following           |        82.61% |
| Average Response Latency        |  7.66 seconds |
| Median Response Latency         |  8.53 seconds |
| P95 Response Latency            | 16.28 seconds |
| Prompt Injection Tests Resisted |           2/2 |

The overall evaluation score represents 436 out of 460 possible points assigned by the LLM judge.

### Evaluation Limitations

- The generator and evaluator used the same model, introducing potential self-evaluation bias.
- Manual review identified factual issues that the automated judge overlooked.
- Latency was measured against the local backend, not the production frontend.
- Results represent the initial baseline before subsequent prompt improvements.
- The limited prompt injection tests do not establish comprehensive security.

For detailed methodology, findings, and limitations, see the [Baseline Evaluation Report](evaluation/reports/baseline_report.md).

---

## Project Structure

```text
SamPedia/
│
├── backend/
│   ├── main.py
│   ├── sampedia.py
│   └── test_api.py
│
├── data/
│   └── profile.json
│
├── evaluation/
│   ├── reports/
│   │   └── baseline_report.md
│   ├── dataset.json
│   ├── judge.py
│   ├── metrics.py
│   ├── run_evaluation.py
│   └── run_judge.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── api.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
├── .python-version
├── pyproject.toml
├── uv.lock
└── README.md
```

---

## Getting Started

### Prerequisites

- Python 3.13+
- Node.js and npm
- uv package manager
- Groq API key
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/samarth-mishra05/SamPedia.git
cd SamPedia
```

### 2. Install Backend Dependencies

```bash
uv sync --frozen
```

### 3. Configure Backend Environment Variables

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key
ALLOWED_ORIGINS=http://localhost:5173
```

Do not commit your `.env` file or API credentials to GitHub.

### 4. Start the Backend

From the project root:

```bash
uv run uvicorn main:app --app-dir backend --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

Health check:

```text
http://127.0.0.1:8000/health
```

### 5. Configure and Start the Frontend

Create a `.env.local` file inside the `frontend` directory:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Run:

```bash
cd frontend
npm install
npm run dev
```

Open:

```text
http://localhost:5173
```

---

## API Reference

| Method | Endpoint    | Description                             |
| ------ | ----------- | --------------------------------------- |
| GET    | `/health` | Checks backend availability             |
| POST   | `/chat`   | Generates and streams chatbot responses |

### Example Request

```json
{
  "message": "What are Samarth's technical skills?",
  "session_id": null
}
```

Subsequent requests can include the returned session ID to maintain conversation context.

---

## Running the Evaluation

Ensure the FastAPI backend is running before collecting responses.

From the project root:

### Generate Responses

```bash
uv run python evaluation/run_evaluation.py
```

### Calculate Performance Metrics

```bash
uv run python evaluation/metrics.py
```

### Run Semantic Evaluation

```bash
uv run python evaluation/run_judge.py --all
```

The evaluation runner captures chatbot responses, while the judge runner evaluates factual accuracy, completeness, groundedness, relevance, and instruction following.

The judge runner supports resuming interrupted evaluations. Archive previous judgment files before evaluating changed responses or using a different rubric.

---

## Engineering Decisions

- **Direct Context Grounding:** Structured JSON is supplied directly to the LLM because the portfolio dataset is small and static. A vector database or RAG pipeline would introduce unnecessary complexity.
- **Server-Sent Events:** Enables progressive response streaming through a standard HTTP connection.
- **In-Memory Sessions:** Provides lightweight conversation management without requiring a dedicated database.
- **Structured Evaluation:** Combines deterministic performance metrics with semantic evaluation to identify response-quality issues.
- **Prompt-Based Guardrails:** Restricts responses to documented profile information and handles unsupported questions without intentionally fabricating facts.

### Known Limitations

- In-memory conversation history may reset when the backend restarts.
- Cloud cold starts and model latency can affect response speed.
- Prompt-based grounding cannot guarantee zero hallucinations.
- Automated evaluation scores require human interpretation.

---

## Author

**Samarth Mishra**

B.Tech Computer Science and Engineering — Big Data AnalyticsParul University

- [GitHub](https://github.com/samarth-mishra05)
- [LinkedIn](https://www.linkedin.com/in/samarthmishra35/)
- [SamPedia Live Demo](https://sampedia-smoky.vercel.app/)

---

Built as an Applied AI project demonstrating LLM integration, prompt engineering, real-time streaming, API development, automated evaluation, and cloud deployment.
