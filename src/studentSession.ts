import type { SupabaseClient, User } from '@supabase/supabase-js';

type Auth = Pick<SupabaseClient['auth'], 'getSession' | 'getUser' | 'signInWithPassword' | 'signOut'>;
type Storage = Pick<globalThis.Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function studentSessionKeys(projectUrl: string) {
  const project = new URL(projectUrl).hostname;
  return { session: `yehtet.lms.auth.${project}`, activity: `yehtet.lms.activity.${project}` };
}

export function studentAuthOptions(projectUrl: string) {
  return {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    storageKey: studentSessionKeys(projectUrl).session,
  };
}

function isRejected(error: unknown) {
  const status = (error as { status?: number } | null)?.status;
  return status === 400 || status === 401 || status === 403 || status === 422;
}

export function createStudentSession<T>({ auth, projectUrl, storage, mapUser, idleMs, now = Date.now }: {
  auth: Auth;
  projectUrl: string;
  storage: Storage;
  mapUser: (user: User) => T | null;
  idleMs: number;
  now?: () => number;
}) {
  const keys = studentSessionKeys(projectUrl);
  let epoch = 0;
  let memoryActivity = 0;

  function readActivity() {
    try {
      const value = Number(storage.getItem(keys.activity));
      return Number.isFinite(value) && value > 0 && value <= now() ? value : 0;
    } catch { return memoryActivity; }
  }

  function touch(force = false) {
    const previous = readActivity();
    if (!force && (!previous || now() - previous >= idleMs || now() - previous < 30000)) return;
    memoryActivity = now();
    try { storage.setItem(keys.activity, String(memoryActivity)); } catch { /* Storage may be disabled. */ }
  }

  function isExpired() {
    const previous = readActivity();
    return !previous || now() - previous >= idleMs;
  }

  async function signOut() {
    const operation = ++epoch;
    memoryActivity = 0;
    try { storage.removeItem(keys.activity); } catch { /* Fail closed on the next restore. */ }
    try { await auth.signOut({ scope: 'local' }); } catch { /* Still remove this browser's cached session. */ }
    finally {
      if (operation === epoch) {
        try { storage.removeItem(keys.session); } catch { /* The SDK also clears its session. */ }
      }
    }
  }

  async function restore() {
    const operation = epoch;
    const sessionResult = await auth.getSession();
    if (operation !== epoch) return null;
    if (sessionResult.error) {
      if (isRejected(sessionResult.error)) { await signOut(); return null; }
      throw new Error('Student session verification is temporarily unavailable.');
    }
    if (!sessionResult.data.session) return null;
    if (isExpired()) { await signOut(); return null; }
    // Local SDK storage is only a credential cache, never proof of enrollment.
    const result = await auth.getUser();
    if (operation !== epoch) return null;
    if (result.error) {
      if (isRejected(result.error)) { await signOut(); return null; }
      throw new Error('Student session verification is temporarily unavailable.');
    }
    const student = result.data.user && mapUser(result.data.user);
    if (!student) { await signOut(); return null; }
    return student;
  }

  async function signIn(email: string, password: string) {
    await signOut();
    const operation = ++epoch;
    const result = await auth.signInWithPassword({ email, password });
    if (operation !== epoch) return null;
    if (result.error) {
      if (isRejected(result.error)) return null;
      throw new Error('Student sign-in is temporarily unavailable.');
    }
    touch(true);
    return restore();
  }

  return { signIn, restore, signOut, touch, isExpired };
}
