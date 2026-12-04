import 'server-only';
import crypto from 'node:crypto';

const API = 'https://api.github.com';

export function githubHeaders(token?: string): HeadersInit {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'pipeline-sentinel',
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export async function githubGet<T>(pathOrUrl: string, token?: string): Promise<T> {
  const url = pathOrUrl.startsWith('http') ? pathOrUrl : `${API}${pathOrUrl}`;
  const res = await fetch(url, { headers: githubHeaders(token), cache: 'no-store' });
  if (!res.ok) throw new Error(`GitHub API ${res.status} for ${url}`);
  return res.json() as Promise<T>;
}

/** True if the token's user can see the repository with this numeric id. */
export async function canAccessRepo(repoId: number, token: string): Promise<boolean> {
  const res = await fetch(`${API}/repositories/${repoId}`, { headers: githubHeaders(token), cache: 'no-store' });
  return res.ok;
}

/** Downloads the plain-text log of a job. GitHub answers with a redirect to a signed URL. */
export async function downloadJobLog(repoFullName: string, jobId: number, token: string): Promise<string> {
  const res = await fetch(`${API}/repos/${repoFullName}/actions/jobs/${jobId}/logs`, {
    headers: githubHeaders(token),
    redirect: 'follow',
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Could not download job log (${res.status}).`);
  return res.text();
}

/** Checks the X-Hub-Signature-256 header against GITHUB_WEBHOOK_SECRET. */
export function verifyWebhookSignature(body: string, signature: string | null, secret: string): boolean {
  if (!signature?.startsWith('sha256=')) return false;
  const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(body).digest('hex');
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function appOrigin(requestUrl: string): string {
  return (process.env.APP_URL || new URL(requestUrl).origin).replace(/\/$/, '');
}
