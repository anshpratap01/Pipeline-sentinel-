import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { appOrigin } from '@/lib/github';
import { cookieOptions } from '@/lib/session';

export const dynamic = 'force-dynamic';

export function GET(request: Request) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const origin = appOrigin(request.url);
  if (!clientId || !process.env.GITHUB_CLIENT_SECRET) {
    return NextResponse.redirect(`${origin}/?error=oauth_not_configured`);
  }

  const state = crypto.randomBytes(16).toString('hex');
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${origin}/api/auth/github/callback`,
    scope: 'read:user repo workflow',
    state,
  });
  const res = NextResponse.redirect(`https://github.com/login/oauth/authorize?${params}`);
  res.cookies.set('ps_oauth_state', state, { ...cookieOptions, maxAge: 600 });
  return res;
}
