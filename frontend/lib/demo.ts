import 'server-only';
import { predictRisk } from './model';
import type { Analysis, Prediction } from './store';

// Sample data for demo mode. Risk scores come from the real model.

export const DEMO_AVATAR =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="20" fill="#16171a"/><text x="20" y="26" font-size="16" text-anchor="middle" fill="#f1e7cd" font-family="sans-serif">D</text></svg>',
  );

export const DEMO_REPOS = [
  { id: 900001, name: 'payments-api', full_name: 'demo-org/payments-api', private: false, html_url: '#', description: 'Demo repository' },
  { id: 900002, name: 'web-dashboard', full_name: 'demo-org/web-dashboard', private: false, html_url: '#', description: 'Demo repository' },
];

const DEMO_PRS = [
  // Synthetic pull requests; the scores below are the real model's output for these inputs.
  { repoId: 900001, prNumber: 44, prTitle: 'Add multi-currency refunds', lines_added: 900, lines_deleted: 5, files_changed: 3, commits: 1, comments: 0, author_association: 'CONTRIBUTOR' },
  { repoId: 900001, prNumber: 42, prTitle: 'Refactor payment retry logic', lines_added: 640, lines_deleted: 120, files_changed: 18, commits: 9, comments: 6, author_association: 'MEMBER' },
  { repoId: 900001, prNumber: 43, prTitle: 'Fix typo in README', lines_added: 2, lines_deleted: 1, files_changed: 1, commits: 1, comments: 0, author_association: 'MEMBER' },
  { repoId: 900002, prNumber: 18, prTitle: 'Add retry backoff to the API client', lines_added: 120, lines_deleted: 5, files_changed: 1, commits: 1, comments: 0, author_association: 'CONTRIBUTOR' },
  { repoId: 900002, prNumber: 17, prTitle: 'Upgrade charting library', lines_added: 210, lines_deleted: 180, files_changed: 7, commits: 3, comments: 2, author_association: 'MEMBER' },
];

const DEMO_ANALYSES: Omit<Analysis, 'id' | 'status' | 'createdAt'>[] = [
  {
    repoId: 900001,
    repoFullName: 'demo-org/payments-api',
    githubRunId: 7781234501,
    conclusion:
      'The test job failed because jest could not resolve the module "../utils/currency". The file was renamed to currencyUtils.ts in this commit but one import was not updated.',
    suggestion:
      'Update the import in src/services/refund.ts to "../utils/currencyUtils", or add a re-export in utils/currency.ts. Run npm test locally before pushing.',
    rawLog:
      "Run npm test\n> payments-api@1.4.0 test\n> jest\n\nFAIL src/services/refund.test.ts\n  Test suite failed to run\n\n    Cannot find module '../utils/currency' from 'src/services/refund.ts'\n\nTest Suites: 1 failed, 23 passed, 24 total\nError: Process completed with exit code 1.",
  },
  {
    repoId: 900002,
    repoFullName: 'demo-org/web-dashboard',
    githubRunId: 7781299902,
    conclusion: 'The build step ran out of memory while type-checking (JavaScript heap out of memory).',
    suggestion: 'Set NODE_OPTIONS=--max-old-space-size=4096 in the workflow env, or enable "incremental" in tsconfig to reduce memory use.',
    rawLog:
      'Run npm run build\n> next build\n\nCreating an optimized production build ...\n<--- Last few GCs --->\nFATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory\nError: Process completed with exit code 134.',
  },
];

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

export function demoAnalyses(repoId: number): Analysis[] {
  return DEMO_ANALYSES.filter((a) => a.repoId === repoId).map((a, i) => ({
    ...a,
    id: `demo-a-${a.githubRunId}`,
    status: 'failure',
    createdAt: hoursAgo(3 + i),
  }));
}

/** Everything in the demo, for the public landing page's strip bay. */
export function demoBoard() {
  return DEMO_REPOS.map((repo) => ({
    repo: repo.full_name,
    predictions: demoPredictions(repo.id),
    analyses: demoAnalyses(repo.id),
  }));
}

export function demoPredictions(repoId: number): Prediction[] {
  return DEMO_PRS.filter((p) => p.repoId === repoId).map((p, i) => ({
    id: `demo-p-${p.repoId}-${p.prNumber}`,
    repoId: p.repoId,
    prId: p.repoId * 1000 + p.prNumber,
    prNumber: p.prNumber,
    prTitle: p.prTitle,
    riskScore: predictRisk(p),
    status: 'Open',
    createdAt: hoursAgo(1 + i),
    metrics: { added: p.lines_added, deleted: p.lines_deleted, files: p.files_changed, commits: p.commits, comments: p.comments },
  }));
}
