import 'server-only';
import { NextResponse } from 'next/server';
import { canAccessRepo } from './github';
import { getSession, type Session } from './session';

/**
 * Returns the session if the user may read data for this repository,
 * or a NextResponse with the error to send back.
 */
export async function authorizeRepo(repoIdParam: string): Promise<{ session: Session; repoId: number } | NextResponse> {
  const session = await getSession();
  if (!session) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const repoId = Number(repoIdParam);
  if (!Number.isInteger(repoId) || repoId <= 0) {
    return NextResponse.json({ message: 'Invalid repository id.' }, { status: 400 });
  }
  if (!session.demo && !(session.accessToken && (await canAccessRepo(repoId, session.accessToken)))) {
    return NextResponse.json({ message: 'Repository not found.' }, { status: 404 });
  }
  return { session, repoId };
}
