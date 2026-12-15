import { after, NextResponse } from 'next/server';
import { analyzeLog } from '@/lib/gemini';
import { downloadJobLog, githubGet, verifyWebhookSignature } from '@/lib/github';
import { predictRisk } from '@/lib/model';
import { closePrediction, saveAnalysis, savePrediction } from '@/lib/store';

export const dynamic = 'force-dynamic';
// Log download + Gemini can take a while; the work runs after GitHub gets its response.
export const maxDuration = 60;

const LOG_LIMIT = 30000;

interface Repo { id: number; full_name: string }
interface PullRequest {
  id: number;
  number: number;
  title: string;
  url: string;
  additions?: number;
  deletions?: number;
  changed_files?: number;
  commits?: number;
  comments?: number;
  author_association?: string;
}
interface WorkflowRun { id: number; conclusion: string | null; jobs_url: string }

export async function POST(request: Request) {
  const body = await request.text();
  const secret = process.env.GITHUB_WEBHOOK_SECRET;

  if (secret) {
    if (!verifyWebhookSignature(body, request.headers.get('x-hub-signature-256'), secret)) {
      return NextResponse.json({ message: 'Invalid signature.' }, { status: 401 });
    }
  } else if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ message: 'GITHUB_WEBHOOK_SECRET is not configured.' }, { status: 503 });
  } else {
    console.warn('GITHUB_WEBHOOK_SECRET not set: accepting unsigned webhook (development only).');
  }

  let event: Record<string, any>;
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ message: 'Body must be JSON.' }, { status: 400 });
  }
  const eventType = request.headers.get('x-github-event');
  console.log(`Received webhook event: ${eventType} (${event.action ?? 'no action'})`);

  if (eventType === 'ping') return NextResponse.json({ message: 'pong' });

  if (eventType === 'workflow_run' && event.action === 'completed' && event.workflow_run?.conclusion === 'failure') {
    after(() => handleFailedRun(event.workflow_run, event.repository).catch((e) => console.error('workflow_run failed:', e)));
    return NextResponse.json({ message: 'Failed run queued for analysis.' }, { status: 202 });
  }

  if (eventType === 'pull_request' && ['opened', 'synchronize', 'reopened'].includes(event.action)) {
    after(() => handlePullRequest(event.pull_request, event.repository).catch((e) => console.error('pull_request failed:', e)));
    return NextResponse.json({ message: 'Pull request queued for prediction.' }, { status: 202 });
  }

  if (eventType === 'pull_request' && event.action === 'closed') {
    await closePrediction(event.repository.id, event.pull_request.id);
    return NextResponse.json({ message: 'Pull request closed.' });
  }

  return NextResponse.json({ message: 'Event ignored.' });
}

async function handleFailedRun(run: WorkflowRun, repo: Repo) {
  const token = process.env.GITHUB_PERSONAL_ACCESS_TOKEN;
  if (!token) throw new Error('GITHUB_PERSONAL_ACCESS_TOKEN is not set; cannot read workflow logs.');

  const { jobs } = await githubGet<{ jobs: { id: number; conclusion: string | null }[] }>(run.jobs_url, token);
  const failedJob = jobs.find((j) => j.conclusion === 'failure');
  if (!failedJob) {
    console.log(`Run ${run.id}: no failed job found.`);
    return;
  }

  const log = await downloadJobLog(repo.full_name, failedJob.id, token);
  // The end of a log is where the error usually is.
  const logExcerpt = log.length > LOG_LIMIT ? log.slice(-LOG_LIMIT) : log;
  const analysis = await analyzeLog(logExcerpt);

  await saveAnalysis({
    id: `${run.id}`,
    repoId: repo.id,
    repoFullName: repo.full_name,
    githubRunId: run.id,
    status: run.conclusion ?? 'failure',
    conclusion: analysis.conclusion,
    suggestion: analysis.suggestion,
    rawLog: logExcerpt,
    createdAt: new Date().toISOString(),
  });
  console.log(`Saved analysis for run ${run.id} (${repo.full_name}).`);
}

async function handlePullRequest(prSummary: PullRequest, repo: Repo) {
  let pr = prSummary;
  // Webhook payloads normally include the size fields; fetch the full PR if not.
  if (pr.additions === undefined || pr.changed_files === undefined) {
    pr = await githubGet<PullRequest>(pr.url, process.env.GITHUB_PERSONAL_ACCESS_TOKEN);
  }

  const riskScore = predictRisk({
    lines_added: pr.additions ?? 0,
    lines_deleted: pr.deletions ?? 0,
    files_changed: pr.changed_files ?? 0,
    commits: pr.commits,
    comments: pr.comments,
    author_association: pr.author_association,
  });

  await savePrediction({
    id: `${pr.id}`,
    repoId: repo.id,
    prId: pr.id,
    prNumber: pr.number,
    prTitle: pr.title,
    riskScore,
    status: 'Open',
    createdAt: new Date().toISOString(),
    metrics: {
      added: pr.additions ?? 0,
      deleted: pr.deletions ?? 0,
      files: pr.changed_files ?? 0,
      commits: pr.commits,
      comments: pr.comments,
    },
  });
  console.log(`Saved prediction ${riskScore} for PR #${pr.number} (${repo.full_name}).`);
}
