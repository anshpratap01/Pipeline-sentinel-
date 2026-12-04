import { NextResponse } from 'next/server';
import { DEMO_REPOS } from '@/lib/demo';
import { githubGet } from '@/lib/github';
import { getSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  if (session.demo) return NextResponse.json(DEMO_REPOS);

  try {
    const repos = await githubGet<unknown[]>('/user/repos?sort=updated&per_page=100', session.accessToken);
    return NextResponse.json(repos);
  } catch (error) {
    console.error('Error fetching repositories:', error);
    return NextResponse.json({ message: 'Failed to fetch repositories.' }, { status: 502 });
  }
}
