import { createHmac, timingSafeEqual } from 'node:crypto';
function base64UrlEncode(input) {
    return Buffer.from(input, 'utf8').toString('base64url');
}
function base64UrlDecode(input) {
    return Buffer.from(input, 'base64url').toString('utf8');
}
function sign(body, secret) {
    return createHmac('sha256', secret).update(body).digest('base64url');
}
export function parseCookies(header) {
    const cookies = {};
    if (!header)
        return cookies;
    for (const part of header.split(';')) {
        const eq = part.indexOf('=');
        if (eq === -1)
            continue;
        const name = part.slice(0, eq).trim();
        const value = part.slice(eq + 1).trim();
        if (name)
            cookies[name] = decodeURIComponent(value);
    }
    return cookies;
}
export function decodeSession(cookieValue, secret) {
    if (!cookieValue)
        return {};
    const dot = cookieValue.lastIndexOf('.');
    if (dot === -1)
        return {};
    const body = cookieValue.slice(0, dot);
    const signature = cookieValue.slice(dot + 1);
    const expected = sign(body, secret);
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b))
        return {};
    try {
        const data = JSON.parse(base64UrlDecode(body));
        if (typeof data === 'object' && data !== null)
            return data;
        return {};
    }
    catch {
        return {};
    }
}
export function encodeSession(data, secret) {
    const body = base64UrlEncode(JSON.stringify(data));
    return `${body}.${sign(body, secret)}`;
}
export function sessionCookieHeader(value) {
    return `session=${encodeURIComponent(value)}; Path=/; HttpOnly`;
}
export function clearSessionCookieHeader() {
    return 'session=; Path=/; HttpOnly; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT';
}
