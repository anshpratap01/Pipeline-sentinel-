import 'server-only';
import crypto from 'node:crypto';
import { cookies } from 'next/headers';

// Sessions live in an encrypted, httpOnly cookie (AES-256-GCM), so they work on
// serverless hosting where server memory does not survive between requests.

export interface SessionUser {
  id: number;
  username: string;
  avatar_url: string;
}

export interface Session {
  user: SessionUser;
  accessToken?: string;
  demo?: boolean;
}

const COOKIE_NAME = 'ps_session';
const MAX_AGE = 60 * 60 * 24; // 1 day

function key(): Buffer {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('SESSION_SECRET is not set.');
    }
    return crypto.createHash('sha256').update('dev-only-insecure-session-secret').digest();
  }
  return crypto.createHash('sha256').update(secret).digest();
}

export function encrypt(data: unknown): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const body = Buffer.concat([cipher.update(JSON.stringify(data), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url');
}

export function decrypt<T>(token: string | undefined): T | null {
  if (!token) return null;
  try {
    const raw = Buffer.from(token, 'base64url');
    const decipher = crypto.createDecipheriv('aes-256-gcm', key(), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    const text = Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString('utf8');
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  return decrypt<Session>(store.get(COOKIE_NAME)?.value);
}

export async function setSession(session: Session): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, encrypt(session), { ...cookieOptions, maxAge: MAX_AGE });
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
