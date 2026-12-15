// Shapes shared by the API routes and the client pages (no server-only imports).

export interface PrMetrics {
  added: number;
  deleted: number;
  files: number;
  commits?: number;
  comments?: number;
}

export interface PredictionView {
  id: string;
  prNumber: number;
  prTitle: string;
  riskScore: number;
  createdAt: string;
  metrics?: PrMetrics;
}

export interface AnalysisView {
  id: string;
  repoFullName: string;
  githubRunId: number;
  status: string;
  conclusion: string;
  suggestion: string;
  rawLog: string;
  createdAt: string;
}

export type RiskBand = 'low' | 'medium' | 'high';

/** Bands used across the product: low up to 40%, medium up to 70%, high above. */
export function riskBand(score: number): RiskBand {
  if (score > 0.7) return 'high';
  if (score > 0.4) return 'medium';
  return 'low';
}

export const BAND_LABEL: Record<RiskBand, string> = { low: 'Low', medium: 'Medium', high: 'High' };
export const BAND_VAR: Record<RiskBand, string> = {
  low: 'var(--color-low)',
  medium: 'var(--color-mid)',
  high: 'var(--color-high)',
};

export const percent = (score: number) => `${(score * 100).toFixed(1)}%`;

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto', style: 'short' });

export function timeAgo(iso: string, now = Date.now()): string {
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
  const abs = Math.abs(seconds);
  if (abs < 60) return rtf.format(seconds, 'second');
  if (abs < 3600) return rtf.format(Math.round(seconds / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(seconds / 3600), 'hour');
  return rtf.format(Math.round(seconds / 86400), 'day');
}
