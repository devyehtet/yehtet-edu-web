import type { Metadata } from 'next';
import { Reset } from '@/views/Auth';

export const metadata: Metadata = { robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ t?: string; error?: string }> }) {
  const { t, error } = await searchParams;
  return <Reset lang="shn" token={t} error={error} />;
}
