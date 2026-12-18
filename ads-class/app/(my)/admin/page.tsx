import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { isAdmin, listAccounts } from '@/lib/access';
import { currentSession } from '@/lib/signedIn';
import { Admin, isShow } from '@/views/Admin';

export const metadata: Metadata = { title: 'ကျောင်းသားများ', robots: { index: false } };

type Query = { show?: string; q?: string; done?: string; did?: string; reset?: string; for?: string; error?: string };

export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  const session = await currentSession();
  if (!session || !isAdmin(session.email)) notFound();
  const p = await searchParams;
  const h = await headers();
  const origin = `${h.get('x-forwarded-proto') ?? 'https'}://${h.get('x-forwarded-host') ?? h.get('host')}`;
  return (
    <Admin
      accounts={await listAccounts()} self={isAdmin}
      show={isShow(p.show) ? p.show : 'all'} q={(p.q ?? '').slice(0, 100)}
      done={p.done} did={p.did} error={p.error} resetFor={p.for}
      reset={p.reset ? `${origin}/reset/?t=${encodeURIComponent(p.reset)}` : undefined}
    />
  );
}
