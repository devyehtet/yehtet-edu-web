import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isAdmin, listAccounts } from '@/lib/access';
import { currentSession } from '@/lib/signedIn';
import { Admin } from '@/views/Admin';

export const metadata: Metadata = { title: 'ကျောင်းသားများ', robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ done?: string; error?: string }> }) {
  const session = await currentSession();
  if (!session || !isAdmin(session.email)) notFound();
  const { done, error } = await searchParams;
  return <Admin accounts={await listAccounts()} done={done} error={!!error} />;
}
