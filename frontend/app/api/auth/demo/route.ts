import { NextResponse } from 'next/server';
import { DEMO_AVATAR } from '@/lib/demo';
import { appOrigin } from '@/lib/github';
import { setSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  await setSession({ demo: true, user: { id: 0, username: 'demo-user', avatar_url: DEMO_AVATAR } });
  return NextResponse.redirect(`${appOrigin(request.url)}/dashboard`);
}
