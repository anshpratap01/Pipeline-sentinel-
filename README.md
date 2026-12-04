<div align="center">

# 🛡️ Pipeline Sentinel

### Intelligent CI/CD failure analysis and prediction

**Know why a build failed in seconds, and which pull requests are likely to fail before you merge them.**

[![CI](https://github.com/anshpratap01/Pipeline-sentinel-/actions/workflows/ci.yml/badge.svg)](https://github.com/anshpratap01/Pipeline-sentinel-/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?logo=nodedotjs&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-Random_Forest-F7931E?logo=scikitlearn&logoColor=white)
![Gemini](https://img.shields.io/badge/Google_Gemini-AI-8E75B9?logo=googlegemini&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

[Features](#-features) •
[Architecture](#-architecture) •
[Quick start](#-quick-start) •
[Configuration](#-configuration) •
[API](#-api-reference) •
[ML model](#-the-prediction-model) •
[Roadmap](#-roadmap)

<img src="docs/images/dashboard.png" alt="Pipeline Sentinel dashboard" width="90%" />

</div>

---

## 📖 Overview

Broken builds cost teams hours: someone has to dig through thousands of log lines to find the one that matters, and risky changes get merged with no warning.

**Pipeline Sentinel** connects to your GitHub repositories and handles both problems:

| | Reactive: **AI root-cause analysis** | Proactive: **failure prediction** |
|---|---|---|
| **Trigger** | A GitHub Actions run fails | A pull request is opened or updated |
| **What happens** | The failed job's log is fetched and sent to Google Gemini | PR features (lines added and deleted, files changed) go to an ML model |
| **You get** | A plain-English root cause and a suggested fix | A failure-risk score shown next to the PR |

## ✨ Features

- 🔐 **Sign in with GitHub** (OAuth) and browse your repositories
- 🤖 **AI log analysis** of failed workflow runs, with the root cause, a suggested fix and the raw log side by side
- 📈 **Risk score for every open PR** from a trained Random Forest model, colour-coded green, amber or red
- ⚡ **Real-time** via GitHub webhooks, so there is nothing to poll
- 🧪 **Demo mode** to try the whole dashboard with sample data, no keys needed
- 🧩 **Three independent services**: UI, API and ML can each be deployed and scaled separately

<div align="center">
<img src="docs/images/result.png" alt="AI analysis of a failed build" width="90%" />
</div>

## 🏗 Architecture

```mermaid
flowchart LR
    GH[(GitHub)] -- "workflow_run / pull_request webhooks" --> BE

    subgraph Pipeline Sentinel
        FE["Frontend<br/>Next.js + Tailwind<br/>:3000"]
        BE["Backend API<br/>Node.js + Express<br/>:3001"]
        ML["Prediction service<br/>Flask + scikit-learn<br/>:5000"]
    end

    FE -- "REST (session cookie)" --> BE
    BE -- "PR features" --> ML
    BE -- "failed job log" --> AI["Google Gemini"]
    BE -- "OAuth, logs, PR details" --> GH
```

**Failed build:** webhook → backend downloads the failed job's log from the GitHub API → Gemini returns `{ conclusion, suggestion }` → saved and shown on the dashboard.

**New PR:** webhook → backend fetches the full PR → `POST /predict` to the ML service → risk score saved and shown next to the PR.

## 🧰 Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4 |
| Backend | Node.js, Express 5, express-session, Axios |
| ML service | Python 3.12, Flask, scikit-learn, pandas, XGBoost, imbalanced-learn |
| AI | Google Gemini (`gemini-2.5-flash` by default) |
| Integrations | GitHub OAuth, GitHub REST API, GitHub webhooks |
| CI | GitHub Actions |

## 🚀 Quick start

### Prerequisites

- **Node.js** 18 or later
- **Python** 3.10 or later
- *(Optional, for live webhooks)* [ngrok](https://ngrok.com/)

### 1. Clone

```bash
git clone https://github.com/anshpratap01/Pipeline-sentinel-.git
cd Pipeline-sentinel-
```

### 2. Start the prediction service (terminal 1)

```bash
cd prediction-service
python -m venv venv
# Windows: .\venv\Scripts\activate    macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python app.py                      # → http://localhost:5000
```

### 3. Start the backend (terminal 2)

```bash
cd backend
npm install
cp .env.example .env               # Windows: copy .env.example .env
node index.js                      # → http://localhost:3001
```

### 4. Start the frontend (terminal 3)

```bash
cd frontend
npm install
npm run dev                        # → http://localhost:3000
```

### 5. Open the app

Go to **http://localhost:3000** and click:

- **Try the demo** to explore the dashboard with sample repositories, PR risk scores from the real model, and example AI analyses, **with no keys required**, or
- **Login with GitHub** once you have [configured OAuth](#-configuration).

### 6. (Optional) Receive live webhooks

```bash
ngrok http 3001
```

In your GitHub repository go to **Settings → Webhooks → Add webhook**:

| Field | Value |
|---|---|
| Payload URL | `https://<your-ngrok-id>.ngrok-free.app/api/webhooks/github` |
| Content type | `application/json` |
| Events | **Workflow runs** and **Pull requests** |

> 💡 The repo includes a manual **Test Failure Workflow** (`.github/workflows/test-failure.yml`). Run it from the Actions tab to generate a failed build and see the AI analysis appear.

## ⚙️ Configuration

Copy `backend/.env.example` to `backend/.env`. Every value is optional for demo mode.

| Variable | Purpose |
|---|---|
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | GitHub OAuth App ([create one](https://github.com/settings/developers)). Callback URL: `http://localhost:3001/api/auth/github/callback` |
| `SESSION_SECRET` | Long random string used to sign session cookies |
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/) key that enables AI root-cause analysis |
| `GEMINI_MODEL` | *(optional)* Overrides the Gemini model; default `gemini-2.5-flash` |
| `GITHUB_PERSONAL_ACCESS_TOKEN` | Classic PAT with `repo` and `workflow` scopes, used to read logs and PR details when webhooks arrive |
| `PORT` | *(optional)* Backend port; default `3001` |

Check what is configured at **http://localhost:3001/api/health**.

## 🔌 API reference

### Backend (`:3001`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | – | Service status and which integrations are configured |
| `GET` | `/api/auth/github` | – | Starts GitHub OAuth login |
| `GET` | `/api/auth/github/callback` | – | OAuth callback |
| `GET` | `/api/auth/demo` | – | Starts a demo session with sample data |
| `GET` | `/api/auth/logout` | – | Ends the session |
| `GET` | `/api/user` | ✅ | Current user |
| `GET` | `/api/repos` | ✅ | User's repositories |
| `GET` | `/api/analyses/:repoId` | ✅ | AI analyses of failed runs for a repo |
| `GET` | `/api/predictions/:repoId` | ✅ | Risk predictions for open PRs |
| `POST` | `/api/webhooks/github` | – | GitHub webhook receiver |

### Prediction service (`:5000`)

```http
POST /predict
Content-Type: application/json

{ "lines_added": 120, "lines_deleted": 30, "files_changed": 5 }
```

```json
{ "risk_score": 0.12 }
```

## 🧠 The prediction model

- **Data:** pull requests from a large open-source project, collected through the GitHub API (`collect_data.py`) and labelled by their CI result
- **Features:** `lines_added`, `lines_deleted`, `files_changed`, `commits`, `comments`, author association, plus the engineered `change_size` and `add_delete_ratio`
- **Model:** Random Forest classifier; SMOTE balances the classes during training
- **Decision threshold:** tuned to about **0.63** to favour recall on failures
- **Retrain:** `python train_model.py` writes `risk_model.pkl` and `feature_columns.pkl`

## 📁 Project structure

```
Pipeline-sentinel-/
├── backend/                 # Express API: OAuth, webhooks, Gemini, demo mode
│   ├── index.js
│   └── .env.example
├── frontend/                # Next.js dashboard
│   └── app/
│       ├── page.tsx         # Landing page
│       └── dashboard/       # Repos, PR risk, AI analyses
├── prediction-service/      # Flask + scikit-learn risk model
│   ├── app.py               # /predict endpoint
│   ├── train_model.py       # Training pipeline
│   ├── collect_data.py      # GitHub data collection
│   └── *.pkl / *.csv        # Trained model and datasets
├── docs/                    # Screenshots and setup notes
└── .github/workflows/       # CI and demo failure workflow
```

## 🗺 Roadmap

- [ ] Persistent storage (PostgreSQL) in place of the in-memory store
- [ ] Richer model features: author history, code complexity, file churn
- [ ] Post the risk score as a comment on the pull request
- [ ] Webhook signature verification (`X-Hub-Signature-256`)
- [ ] Docker Compose for one-command startup
- [ ] GitLab, Bitbucket and CircleCI support

## 🤝 Contributing

Contributions are welcome:

1. Fork the repository
2. Create a branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "Add my feature"`
4. Push and open a pull request

## 🙏 Acknowledgements

Based on the original Pipeline Sentinel project by [amitesh3168](https://github.com/amitesh3168/Pipeline-Sentinel---Intelligent-CI-CD-Failure-Analysis-Prediction-).

## 📄 License

Released under the MIT License.

<div align="center">
<sub>Built with ☕ and a lot of red builds.</sub>
</div>
