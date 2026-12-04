import { NextResponse } from 'next/server';
import { storageKind } from '@/lib/store';
import { geminiConfigured } from '@/lib/gemini';

export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json({
    status: 'ok',
    storage: storageKind,
    githubOAuthConfigured: Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
    geminiConfigured: geminiConfigured(),
    patConfigured: Boolean(process.env.GITHUB_PERSONAL_ACCESS_TOKEN),
    webhookSecretConfigured: Boolean(process.env.GITHUB_WEBHOOK_SECRET),
    sessionSecretConfigured: Boolean(process.env.SESSION_SECRET),
  });
}
