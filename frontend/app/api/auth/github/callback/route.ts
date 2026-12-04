import { NextRequest, NextResponse } from 'next/server';
import { appOrigin, githubGet } from '@/lib/github';
import { setSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const origin = appOrigin(request.url);
  const code = request.nextUrl.searchParams.get('code');
  const state = request.nextUrl.searchParams.get('state');
  const expectedState = request.cookies.get('ps_oauth_state')?.value;

  if (!code || !state || state !== expectedState) {
    return NextResponse.redirect(`${origin}/?error=oauth_state`);
  }

  try {
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: `${origin}/api/auth/github/callback`,
      }),
    });
    const { access_token } = await tokenRes.json();
    if (!access_token) return NextResponse.redirect(`${origin}/?error=oauth_token`);

    const user = await githubGet<{ id: number; login: string; avatar_url: string }>('/user', access_token);
    await setSession({ user: { id: user.id, username: user.login, avatar_url: user.avatar_url }, accessToken: access_token });

    const res = NextResponse.redirect(`${origin}/dashboard`);
    res.cookies.delete('ps_oauth_state');
    return res;
  } catch (error) {
    console.error('GitHub OAuth callback failed:', error);
    return NextResponse.redirect(`${origin}/?error=oauth_failed`);
  }
}
