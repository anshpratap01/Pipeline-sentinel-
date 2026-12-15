# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, served equally:

- **Developers and small teams** who run GitHub Actions on their repositories. They connect a repository once, then come back when a build goes red ("why did it fail?") or before merging a pull request ("is this change risky?").
- **Evaluators**: examiners, faculty and recruiters who see the product in a demo or viva and judge whether it is a credible, well-engineered system. Most of them use the demo mode, not their own repositories.

## Product Purpose

Pipeline Sentinel connects to GitHub repositories and adds two kinds of intelligence to CI/CD:

1. **Reactive:** when a GitHub Actions run fails, it downloads the failed job's log, asks Google Gemini for a plain-language root cause and a suggested fix, and stores the result next to the raw log.
2. **Proactive:** when a pull request is opened or updated, it scores the probability that the change breaks CI, using a Random Forest trained on pull-request metadata.

Success: a developer understands a failure in seconds instead of scrolling a long log, and sees which open pull requests deserve extra review before merging.

## Positioning

Failure explanation and pre-merge risk scoring in one place, connected with a single webhook and deployed as one serverless Next.js app. The AI explanation is always shown next to the raw log, so the developer can verify it.

## Operating Context

- Sign-in with GitHub OAuth, or a demo mode with sample data (two demo repositories: `demo-org/payments-api`, `demo-org/web-dashboard`).
- Data arrives through GitHub webhooks (`workflow_run`, `pull_request`), verified with HMAC-SHA256.
- Deployed on Vercel (`https://pipelinesentinel.vercel.app`); storage is Upstash Redis, with an in-memory fallback.
- Typical scene: a developer at a laptop after a CI notification; an evaluator watching a projected demo.

## Capabilities and Constraints

- Routes: `/` (public), `/dashboard` (signed in), API under `/api/*` (auth, repos, analyses, predictions, predict, webhooks, health).
- Risk bands used by the product: low ≤ 40%, medium 40–70%, high > 70%; the API's high-risk flag uses τ = 0.627.
- Model features: lines added/deleted, files changed, commits, comments, author association, change size, add/delete ratio. It uses metadata only, not the code itself.
- Only GitHub Actions is supported; GitLab/Jenkins are future work.
- Stack is fixed: Next.js 15 App Router, React 19, Tailwind CSS 4, TypeScript.

## Brand Commitments

- Name: **Pipeline Sentinel**. Keep the shield idea as the mark.
- Credit the team: **Ansh Pratap** and **Amitesh Shukla**, B.Tech CSE (AI & ML), NIET Greater Noida.
- Link to the source code: `https://github.com/anshpratap01/Pipeline-sentinel-`.

## Evidence on Hand

- Measured: 17/17 functional and security test cases passed; prediction API ~5.4 ms mean; TypeScript model matches scikit-learn on 302 inputs (0 mismatches); model trained on 573 merged pull requests of the pandas project.
- Model quality is modest (cross-validated ROC-AUC ≈ 0.60, low recall on failures). Never claim high accuracy, percentages of failures prevented, or time saved.
- No customers, testimonials, logos, pricing or usage statistics exist. Do not invent them.

## Product Principles

1. Explain, then let the developer verify: AI output always sits next to the evidence (raw log, PR facts).
2. Advise, never block: risk scores guide review; they do not gate merges.
3. Zero-setup evaluation: the demo must show the whole product without any account or key.
4. Truthful claims only: describe mechanisms and measured facts, not invented outcomes.
