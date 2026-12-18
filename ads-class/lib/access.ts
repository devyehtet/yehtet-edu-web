/*
 * Accounts and how long each may open the lessons. A new learner registers and gets TRIAL_DAYS free; after that
 * they pay PRICE_THB a month by transfer, and the teacher adds a month on the admin page.
 *
 * The end date lives in the Supabase user's app_metadata (paid_until, plan). Learners cannot change app_metadata;
 * only the server can, with the service role key, which never leaves the server. An account with no paid_until
 * (one the teacher made by hand) never runs out.
 */
export const TRIAL_DAYS = 14;
export const MONTH_DAYS = 30;
export const PRICE_THB = 399;
const DAY = 24 * 60 * 60 * 1000;

export type Plan = 'trial' | 'paid' | 'staff';
export interface Account {
  id: string; email: string; name: string; phone: string; city: string; track: string; message: string;
  createdAt: number; until: number | null; plan: Plan;
}

type User = { id?: string; email?: string; created_at?: string; user_metadata?: Record<string, unknown>; app_metadata?: Record<string, unknown> };

const text = (v: unknown) => (typeof v === 'string' ? v : '');

/** The parts of a Supabase user this site uses. */
export function toAccount(user: User): Account {
  const meta = user.user_metadata ?? {};
  const app = user.app_metadata ?? {};
  const until = typeof app.paid_until === 'string' && !Number.isNaN(Date.parse(app.paid_until)) ? Date.parse(app.paid_until) : null;
  return {
    id: user.id ?? '', email: user.email ?? '', name: text(meta.name), phone: text(meta.phone), city: text(meta.city),
    track: text(meta.track), message: text(meta.message), createdAt: Date.parse(user.created_at ?? '') || 0,
    until, plan: until === null ? 'staff' : app.plan === 'paid' ? 'paid' : 'trial',
  };
}

/** Whether an end date has passed. No end date never passes. */
export const expired = (until: number | null | undefined, now = Date.now()) => typeof until === 'number' && until <= now;

/** The end of a trial that starts now. */
export const trialEnd = (now = Date.now()) => now + TRIAL_DAYS * DAY;

/** One more paid month: from the old end date if it has not passed yet, so paying early loses no days. */
export const addMonth = (until: number | null, now = Date.now()) => Math.max(until ?? 0, now) + MONTH_DAYS * DAY;

/** Whole days left until an end date, never below 0. */
export const daysLeft = (until: number, now = Date.now()) => Math.max(0, Math.ceil((until - now) / DAY));

/** The teacher's emails, from ADMIN_EMAILS (comma separated). They see the admin page. */
export const isAdmin = (email: string | undefined) =>
  !!email && (process.env.ADMIN_EMAILS ?? '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean).includes(email.toLowerCase());

function server() {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  /* The older keys are JWTs and also go in Authorization; the newer sb_secret_ keys go in apikey only. */
  const headers: Record<string, string> = { apikey: key, 'content-type': 'application/json' };
  if (key.startsWith('eyJ')) headers.authorization = `Bearer ${key}`;
  return { url: `${url}/auth/v1/admin/users`, headers };
}

export type Made = { ok: true; account: Account } | { ok: false; error: 'setup' | 'exists' | 'weak' | 'invalid' | 'down' };

/** Makes a confirmed account with a trial, so the learner can log in at once. */
export async function createAccount(input: { email: string; password: string; name: string; phone: string; city: string; track: string; message: string; lang: string }, now = Date.now()): Promise<Made> {
  const s = server();
  if (!s) return { ok: false, error: 'setup' };
  const { email, password, ...meta } = input;
  try {
    const res = await fetch(s.url, {
      method: 'POST', cache: 'no-store', headers: s.headers,
      body: JSON.stringify({
        email, password, email_confirm: true, user_metadata: meta,
        app_metadata: { plan: 'trial', paid_until: new Date(trialEnd(now)).toISOString() },
      }),
    });
    if (res.ok) return { ok: true, account: toAccount(await res.json()) };
    const body = await res.json().catch(() => ({})) as { error_code?: string; code?: string; msg?: string };
    const code = body.error_code ?? body.code ?? '';
    if (code === 'email_exists' || code === 'user_already_exists' || res.status === 409) return { ok: false, error: 'exists' };
    if (code === 'weak_password') return { ok: false, error: 'weak' };
    if (code === 'email_address_invalid' || code === 'validation_failed') return { ok: false, error: 'invalid' };
    return { ok: false, error: res.status === 422 && /already/i.test(body.msg ?? '') ? 'exists' : 'down' };
  } catch {
    return { ok: false, error: 'down' };
  }
}

/** One account by id: the account, null when it no longer exists, or 'down' when Supabase could not be asked. */
export async function getAccount(id: string): Promise<Account | null | 'down'> {
  const s = server();
  if (!s) return 'down';
  try {
    const res = await fetch(`${s.url}/${encodeURIComponent(id)}`, { cache: 'no-store', headers: s.headers });
    if (res.status === 404) return null;
    return res.ok ? toAccount(await res.json()) : 'down';
  } catch {
    return 'down';
  }
}

/** Every account, newest first. */
export async function listAccounts(): Promise<Account[] | 'down'> {
  const s = server();
  if (!s) return 'down';
  const all: Account[] = [];
  try {
    for (let page = 1; page <= 20; page++) {
      const res = await fetch(`${s.url}?page=${page}&per_page=200`, { cache: 'no-store', headers: s.headers });
      if (!res.ok) return 'down';
      const users = ((await res.json()) as { users?: User[] }).users ?? [];
      all.push(...users.map(toAccount));
      if (users.length < 200) break;
    }
  } catch {
    return 'down';
  }
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

/** Adds one paid month to an account and returns it, or null when that did not work. */
export async function extendAccount(id: string, now = Date.now()): Promise<Account | null> {
  const s = server();
  if (!s) return null;
  try {
    const got = await fetch(`${s.url}/${encodeURIComponent(id)}`, { cache: 'no-store', headers: s.headers });
    if (!got.ok) return null;
    const user = (await got.json()) as User;
    const app = { ...(user.app_metadata ?? {}), plan: 'paid', paid_until: new Date(addMonth(toAccount(user).until, now)).toISOString() };
    const res = await fetch(`${s.url}/${encodeURIComponent(id)}`, { method: 'PUT', cache: 'no-store', headers: s.headers, body: JSON.stringify({ app_metadata: app }) });
    return res.ok ? toAccount(await res.json()) : null;
  } catch {
    return null;
  }
}
