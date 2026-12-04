import { NextResponse } from 'next/server';
import { demoAnalyses } from '@/lib/demo';
import { authorizeRepo } from '@/lib/repo-access';
import { listAnalyses } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, { params }: { params: Promise<{ repoId: string }> }) {
  const auth = await authorizeRepo((await params).repoId);
  if (auth instanceof NextResponse) return auth;
  if (auth.session.demo) return NextResponse.json(demoAnalyses(auth.repoId));
  return NextResponse.json(await listAnalyses(auth.repoId));
}
