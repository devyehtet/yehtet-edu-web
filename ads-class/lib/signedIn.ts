import { cookies } from 'next/headers';
import { COOKIE, readSession } from '@/lib/session';

/** Whether this request carries a valid session cookie. Reading it makes the page render on each request. */
export const signedIn = async () => (await readSession((await cookies()).get(COOKIE)?.value)) !== null;
