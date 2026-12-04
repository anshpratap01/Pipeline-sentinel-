import { NextResponse } from 'next/server';
import { appOrigin } from '@/lib/github';
import { clearSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  await clearSession();
  return NextResponse.redirect(`${appOrigin(request.url)}/`);
}
