/*
 * The signed-in cookie. After Supabase accepts the email and password, the server writes a small signed note
 * (who, and until when) into an httpOnly cookie. The proxy checks the signature on every page, with no call to Supabase.
 * Without SESSION_SECRET nobody counts as signed in, so a missing setting keeps the lessons closed.
 */
export const COOKIE = 'ads_class_session';
export const SESSION_DAYS = 7;

/** exp: when this cookie stops working. until and plan: how long the account may open the lessons (see lib/access.ts). */
export interface Session { sub: string; email: string; exp: number; until?: number | null; plan?: string }

const enc = new TextEncoder();
const b64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

async function key(secret: string) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

export const secret = () => {
  const s = process.env.SESSION_SECRET ?? '';
  return s.length >= 32 ? s : null;
};

export async function signSession(session: Session, s = secret()) {
  if (!s) throw new Error('SESSION_SECRET is missing or shorter than 32 characters');
  const body = b64(enc.encode(JSON.stringify(session)));
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', await key(s), enc.encode(body)));
  return `${body}.${b64(sig)}`;
}

/** The session in a cookie, or null when it is missing, changed, expired or cannot be checked. */
export async function readSession(token: string | undefined, s = secret(), now = Date.now()): Promise<Session | null> {
  if (!token || !s) return null;
  const [body, sig, extra] = token.split('.');
  if (!body || !sig || extra !== undefined) return null;
  try {
    const ok = await crypto.subtle.verify('HMAC', await key(s), unb64(sig), enc.encode(body));
    if (!ok) return null;
    const session = JSON.parse(new TextDecoder().decode(unb64(body))) as Session;
    return typeof session.sub === 'string' && typeof session.exp === 'number' && session.exp > now ? session : null;
  } catch {
    return null;
  }
}

/** Only paths on this site, so a link cannot send a learner to another site after signing in. */
export function safeNext(next: unknown, fallback: string) {
  return typeof next === 'string' && /^\/(?![/\\])/.test(next) && !/[\r\n]/.test(next) ? next : fallback;
}

/** Pages a signed-in learner can open after the trial or paid month has run out: how to pay, and the teacher's page. */
export const isAccountPath = (path: string) => /^\/(?:(?:en|shn)\/)?(?:pay|admin)\/?$/.test(path);

/** Pages anyone can open: the welcome page, register and login, in each language. */
export const isPublicPath = (path: string) => /^\/(?:(?:en|shn)\/)?(?:welcome|login|register)\/?$/.test(path);
