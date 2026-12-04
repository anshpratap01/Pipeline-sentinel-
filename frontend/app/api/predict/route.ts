import { NextResponse } from 'next/server';
import { predictRisk, RISK_THRESHOLD } from '@/lib/model';

export const dynamic = 'force-dynamic';

// Same contract as the Flask service: POST { lines_added, lines_deleted, files_changed, ... }
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Body must be JSON.' }, { status: 400 });
  }
  for (const field of ['lines_added', 'lines_deleted', 'files_changed']) {
    if (!Number.isFinite(Number(body[field]))) {
      return NextResponse.json({ error: `"${field}" must be a number.` }, { status: 400 });
    }
  }
  const riskScore = predictRisk({
    lines_added: Number(body.lines_added),
    lines_deleted: Number(body.lines_deleted),
    files_changed: Number(body.files_changed),
    commits: Number(body.commits ?? 0),
    comments: Number(body.comments ?? 0),
    author_association: typeof body.author_association === 'string' ? body.author_association : undefined,
  });
  return NextResponse.json({ risk_score: riskScore, high_risk: riskScore >= RISK_THRESHOLD, threshold: RISK_THRESHOLD });
}
