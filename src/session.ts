import { createHmac, timingSafeEqual } from 'node:crypto';

/** What the Flask session cookie carried: the logged-in username and flash messages. */
export interface SessionData {
  username?: string;
  flashes?: [string, string][];
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, 'utf8').toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

function sign(body: string, secret: string): string {
  return createHmac('sha256', secret).update(body).digest('base64url');
}

export function parseCookies(header: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!header) return cookies;
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const name = part.slice(0, eq).trim();
    const value = part.slice(eq + 1).trim();
    if (name) cookies[name] = decodeURIComponent(value);
  }
  return cookies;
}

export function decodeSession(
  cookieValue: string | undefined,
  secret: string,
): SessionData {
  if (!cookieValue) return {};
  const dot = cookieValue.lastIndexOf('.');
  if (dot === -1) return {};
  const body = cookieValue.slice(0, dot);
  const signature = cookieValue.slice(dot + 1);
  const expected = sign(body, secret);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return {};
  try {
    const data = JSON.parse(base64UrlDecode(body));
    if (typeof data === 'object' && data !== null) return data as SessionData;
    return {};
  } catch {
    return {};
  }
}

export function encodeSession(data: SessionData, secret: string): string {
  const body = base64UrlEncode(JSON.stringify(data));
  return `${body}.${sign(body, secret)}`;
}

export function sessionCookieHeader(value: string): string {
  return `session=${encodeURIComponent(value)}; Path=/; HttpOnly`;
}

export function clearSessionCookieHeader(): string {
  return 'session=; Path=/; HttpOnly; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT';
}
