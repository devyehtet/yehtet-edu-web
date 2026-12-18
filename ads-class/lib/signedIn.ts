import { cookies } from 'next/headers';
import { COOKIE, readSession } from '@/lib/session';

/** The session this request carries, or null. Reading it makes the page render on each request. */
export const currentSession = async () => readSession((await cookies()).get(COOKIE)?.value);

/** Whether this request carries a valid session cookie. */
export const signedIn = async () => (await currentSession()) !== null;
