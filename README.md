<div align="center">

# 🛡️ Pipeline Sentinel

### Intelligent CI/CD failure analysis and prediction

**Know why a build failed in seconds, and which pull requests are likely to fail before you merge them.**

[![CI](https://github.com/anshpratap01/Pipeline-sentinel-/actions/workflows/ci.yml/badge.svg)](https://github.com/anshpratap01/Pipeline-sentinel-/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-Random_Forest-F7931E?logo=scikitlearn&logoColor=white)
![Gemini](https://img.shields.io/badge/Google_Gemini-AI-8E75B9?logo=googlegemini&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

[Features](#-features) •
[Architecture](#-architecture) •
[Deploy](#-deploy-to-vercel) •
[Run locally](#-run-locally) •
[Configuration](#-configuration) •
[API](#-api-reference) •
[ML model](#-the-prediction-model)

<img src="docs/images/dashboard.png" alt="Pipeline Sentinel dashboard" width="90%" />

</div>

---

## 📖 Overview

Broken builds cost teams hours: someone has to dig through thousands of log lines to find the one that matters, and risky changes get merged with no warning.

**Pipeline Sentinel** connects to your GitHub repositories and handles both problems:

| | Reactive: **AI root-cause analysis** | Proactive: **failure prediction** |
|---|---|---|
| **Trigger** | A GitHub Actions run fails | A pull request is opened or updated |
| **What happens** | The failed job's log is fetched and sent to Google Gemini | PR features (lines added and deleted, files changed and more) go to a trained ML model |
| **You get** | A plain-English root cause and a suggested fix | A failure-risk score next to the PR |

## ✨ Features

- 🔐 **Sign in with GitHub** (OAuth with CSRF state) and browse your repositories
- 🤖 **AI log analysis** of failed workflow runs, with the root cause, a suggested fix and the raw log side by side
- 📈 **Risk score for every open PR** from a Random Forest trained on real CI data, colour-coded green, amber or red
- ⚡ **Real-time** via GitHub webhooks, verified with `X-Hub-Signature-256`
- 🧪 **Demo mode** to try the whole dashboard with sample data, no keys needed
- ☁️ **One-click Vercel deploy**: a single Next.js app, with the ML model running in TypeScript (no Python server needed)
- 🔒 **Encrypted sessions** (AES-256-GCM cookies), and each repository's data is shown only to users who can access that repository on GitHub

<div align="center">
<img src="docs/images/result.png" alt="AI analysis of a failed build" width="90%" />
</div>

## 🏗 Architecture

```mermaid
flowchart LR
    GH[(GitHub)] -- "webhooks: workflow_run, pull_request" --> API

    subgraph Vercel["Next.js app (Vercel)"]
        UI["Dashboard<br/>React + Tailwind"]
        API["API routes<br/>auth · repos · webhooks"]
        ML["Risk model<br/>Random Forest in TypeScript"]
    end

    UI -- "fetch /api/*" --> API
    API --> ML
    API -- "failed job log" --> AI["Google Gemini"]
    API -- "OAuth, logs, repos" --> GH
    API <--> DB[("Upstash Redis")]

    subgraph Offline["prediction-service (Python)"]
        TR["train_model.py<br/>scikit-learn"] --> EX["export_model_json.py"]
    end
    EX -- "risk_model.json" --> ML
```

- **Failed build:** webhook → signature verified → the failed job's log is downloaded → Gemini returns `{ conclusion, suggestion }` → saved to Redis → shown on the dashboard.
- **New or updated PR:** webhook → features taken from the payload → Random Forest scores the risk → saved → shown next to the PR. When the PR is closed it disappears from the list.
- **The model** is trained in Python, then exported to JSON and evaluated in TypeScript. It gives the same scores as the Python model; on 300 random PRs the largest difference was 0.0001.

## 🧰 Tech stack

| Layer | Technology |
|---|---|
| App | Next.js 15 (App Router, route handlers), React 19, TypeScript, Tailwind CSS 4 |
| Storage | Upstash Redis (REST); in-memory fallback for local development |
| ML | Python 3.12, scikit-learn, pandas, imbalanced-learn (training); TypeScript tree evaluator (serving) |
| AI | Google Gemini (`gemini-2.5-flash` by default) |
| Integrations | GitHub OAuth, GitHub REST API, GitHub webhooks |
| CI / hosting | GitHub Actions, Vercel |

## ☁️ Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fanshpratap01%2FPipeline-sentinel-&root-directory=frontend&env=SESSION_SECRET,GITHUB_WEBHOOK_SECRET&envDescription=SESSION_SECRET%20and%20GITHUB_WEBHOOK_SECRET%20are%20required.%20Add%20GitHub%20OAuth%20and%20Gemini%20keys%20for%20full%20features.)

### 1. Import the project

On Vercel go to **Add New → Project** and import this repository, then set:

| Setting | Value |
|---|---|
| Root Directory | `frontend` |
| Framework Preset | **Next.js** |

### 2. Add storage

In the project, go to **Storage → Create Database → Upstash (Redis)** and connect it. Vercel adds the connection variables for you.

### 3. Add environment variables

In **Settings → Environment Variables**, add the variables listed under [Configuration](#-configuration). At minimum, set `SESSION_SECRET` and `GITHUB_WEBHOOK_SECRET`. Then **redeploy**.

### 4. Create a GitHub OAuth App

Go to [github.com/settings/developers](https://github.com/settings/developers) → **New OAuth App**:

| Field | Value |
|---|---|
| Homepage URL | `https://<your-project>.vercel.app` |
| Authorization callback URL | `https://<your-project>.vercel.app/api/auth/github/callback` |

Copy the Client ID and a new client secret into `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`.

### 5. Connect your repositories

In each repository you want monitored, go to **Settings → Webhooks → Add webhook**:

| Field | Value |
|---|---|
| Payload URL | `https://<your-project>.vercel.app/api/webhooks/github` |
| Content type | `application/json` |
| Secret | the same value as `GITHUB_WEBHOOK_SECRET` |
| Events | **Workflow runs** and **Pull requests** |

GitHub sends a `ping` first, and you should see a green ✔ next to the webhook.

> 💡 This repo includes a manual **Test Failure Workflow** (`.github/workflows/test-failure.yml`). Run it from the Actions tab to generate a failed build and see the AI analysis appear.

## 💻 Run locally

```bash
git clone https://github.com/anshpratap01/Pipeline-sentinel-.git
cd Pipeline-sentinel-/frontend
npm install
cp .env.example .env.local        # Windows: copy .env.example .env.local
npm run dev                       # → http://localhost:3000
```

Open **http://localhost:3000** and click **Try the demo**, or log in with GitHub after you fill in `.env.local`. For a local OAuth App, use the callback URL `http://localhost:3000/api/auth/github/callback`. To receive webhooks locally, run `ngrok http 3000`.

<details>
<summary><b>Legacy three-service setup (Express + Flask)</b></summary>

The original architecture is still in the repo. Use it if you want the Python model served by Flask:

```bash
# Terminal 1: ML API on :5000
cd prediction-service && python -m venv venv
# Windows: .\venv\Scripts\activate    macOS/Linux: source venv/bin/activate
pip install -r requirements.txt && python app.py

# Terminal 2: Express API on :3001 (configure backend/.env from backend/.env.example)
cd backend && npm install && node index.js
```

</details>

## ⚙️ Configuration

Set these in `frontend/.env.local` locally, or in Vercel's Environment Variables. Template: [`frontend/.env.example`](frontend/.env.example).

| Variable | Required | Purpose |
|---|---|---|
| `SESSION_SECRET` | ✅ production | Random string (32+ chars) used to encrypt session cookies |
| `GITHUB_WEBHOOK_SECRET` | ✅ production | Shared secret used to verify webhook signatures |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | for login | GitHub OAuth App credentials |
| `GITHUB_PERSONAL_ACCESS_TOKEN` | for AI analysis | Classic PAT with `repo` and `workflow` scopes, used to read failed-job logs |
| `GEMINI_API_KEY` | for AI analysis | [Google AI Studio](https://aistudio.google.com/) key |
| `GEMINI_MODEL` | – | Overrides the model; default `gemini-2.5-flash` |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | on Vercel | Added automatically by the Upstash integration (`KV_REST_API_*` also works) |
| `APP_URL` | – | Forces the public URL used for OAuth redirects |

Check what's configured at **`/api/health`**.

## 🔌 API reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | – | Status, storage type and which integrations are configured |
| `GET` | `/api/auth/github` | – | Starts GitHub OAuth login |
| `GET` | `/api/auth/github/callback` | – | OAuth callback |
| `GET` | `/api/auth/demo` | – | Starts a demo session with sample data |
| `GET` | `/api/auth/logout` | – | Ends the session |
| `GET` | `/api/user` | ✅ | Current user |
| `GET` | `/api/repos` | ✅ | The user's repositories |
| `GET` | `/api/analyses/:repoId` | ✅ | AI analyses of failed runs (the user must have access to the repo) |
| `GET` | `/api/predictions/:repoId` | ✅ | Risk scores for open PRs (the user must have access to the repo) |
| `POST` | `/api/predict` | – | Scores a change: `{ lines_added, lines_deleted, files_changed }` |
| `POST` | `/api/webhooks/github` | signature | GitHub webhook receiver |

```bash
curl -X POST https://<your-app>/api/predict \
  -H "Content-Type: application/json" \
  -d '{"lines_added":120,"lines_deleted":30,"files_changed":5}'
# {"risk_score":0.12,"high_risk":false,"threshold":0.627}
```

## 🧠 The prediction model

- **Data:** pull requests from a large open-source project, collected through the GitHub API (`collect_data.py`) and labelled by their CI result
- **Features:** `lines_added`, `lines_deleted`, `files_changed`, `commits`, `comments`, author association, plus the engineered `change_size` and `add_delete_ratio`
- **Model:** Random Forest with 100 trees; SMOTE balances the classes during training
- **Decision threshold:** tuned to about **0.63** to favour recall on failures
- **Retrain and ship:**
  ```bash
  cd prediction-service
  python train_model.py         # writes risk_model.pkl and feature_columns.pkl
  python export_model_json.py   # writes frontend/lib/model/risk_model.json
  ```

## 📁 Project structure

```
Pipeline-sentinel-/
├── frontend/                    # ▶ The deployable Next.js app (Vercel root)
│   ├── app/
│   │   ├── page.tsx             # Landing page
│   │   ├── dashboard/           # Repos, PR risk, AI analyses
│   │   └── api/                 # Route handlers: auth, repos, webhooks, predict…
│   └── lib/
│       ├── model.ts             # Random Forest evaluator
│       ├── model/risk_model.json
│       ├── store.ts             # Upstash Redis / in-memory storage
│       ├── session.ts           # Encrypted cookie sessions
│       ├── github.ts            # GitHub API and webhook signatures
│       └── gemini.ts            # Gemini log analysis
├── prediction-service/          # Python: data collection, training, export (+ legacy Flask API)
├── backend/                     # Legacy Express API
├── docs/                        # Screenshots and notes
└── .github/workflows/           # CI and demo failure workflow
```

## 🗺 Roadmap

- [x] Webhook signature verification
- [x] Persistent storage (Upstash Redis)
- [x] Serverless deployment on Vercel
- [ ] Post the risk score as a comment on the pull request
- [ ] Richer model features: author history, code complexity, file churn
- [ ] GitHub App installation in place of per-repo webhooks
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
