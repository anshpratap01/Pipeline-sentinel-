import 'server-only';
import type { PrMetrics } from './types';

// Storage for analyses and predictions.
// Uses Upstash Redis (REST API) when its env vars are present, which is what
// Vercel's Storage > Upstash integration provides. Otherwise falls back to
// process memory, which is fine for local development but is NOT kept between
// requests on serverless hosting.

export interface Analysis {
  id: string;
  repoId: number;
  repoFullName: string;
  githubRunId: number;
  status: string;
  conclusion: string;
  suggestion: string;
  rawLog: string;
  createdAt: string;
}

export interface Prediction {
  id: string;
  repoId: number;
  prId: number;
  prNumber: number;
  prTitle: string;
  riskScore: number;
  status: 'Open' | 'Closed';
  createdAt: string;
  /** Size facts the model scored; absent on records saved before they were stored. */
  metrics?: PrMetrics;
}

const MAX_ITEMS = 50;

const redisUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

export const storageKind: 'redis' | 'memory' = redisUrl && redisToken ? 'redis' : 'memory';

async function redis<T>(...command: (string | number)[]): Promise<T> {
  const res = await fetch(redisUrl!, {
    method: 'POST',
    headers: { Authorization: `Bearer ${redisToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok || data.error) throw new Error(`Redis error: ${data.error ?? res.status}`);
  return data.result as T;
}

const memory = ((globalThis as Record<string, unknown>).__psMemoryStore ??= new Map<string, string[]>()) as Map<string, string[]>;

async function pushItem(key: string, value: unknown): Promise<void> {
  const json = JSON.stringify(value);
  if (storageKind === 'redis') {
    await redis('LPUSH', key, json);
    await redis('LTRIM', key, 0, MAX_ITEMS - 1);
    return;
  }
  const list = memory.get(key) ?? [];
  list.unshift(json);
  memory.set(key, list.slice(0, MAX_ITEMS));
}

async function listItems<T>(key: string): Promise<T[]> {
  const raw = storageKind === 'redis' ? await redis<string[]>('LRANGE', key, 0, MAX_ITEMS - 1) : memory.get(key) ?? [];
  return raw.map((s) => JSON.parse(s) as T);
}

async function replaceItems(key: string, items: unknown[]): Promise<void> {
  const json = items.map((i) => JSON.stringify(i));
  if (storageKind === 'redis') {
    await redis('DEL', key);
    if (json.length) await redis('RPUSH', key, ...json);
    return;
  }
  memory.set(key, json);
}

const analysesKey = (repoId: number) => `analyses:${repoId}`;
const predictionsKey = (repoId: number) => `predictions:${repoId}`;

export const saveAnalysis = (a: Analysis) => pushItem(analysesKey(a.repoId), a);
export const listAnalyses = (repoId: number) => listItems<Analysis>(analysesKey(repoId));

/** Saves a prediction, replacing any earlier one for the same PR. */
export async function savePrediction(p: Prediction): Promise<void> {
  const existing = await listItems<Prediction>(predictionsKey(p.repoId));
  await replaceItems(predictionsKey(p.repoId), [p, ...existing.filter((e) => e.prId !== p.prId)].slice(0, MAX_ITEMS));
}

export async function closePrediction(repoId: number, prId: number): Promise<void> {
  const existing = await listItems<Prediction>(predictionsKey(repoId));
  if (!existing.some((e) => e.prId === prId)) return;
  await replaceItems(predictionsKey(repoId), existing.map((e) => (e.prId === prId ? { ...e, status: 'Closed' } : e)));
}

export async function listOpenPredictions(repoId: number): Promise<Prediction[]> {
  return (await listItems<Prediction>(predictionsKey(repoId))).filter((p) => p.status === 'Open');
}
