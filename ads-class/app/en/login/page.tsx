import { Login } from '@/views/Auth';

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const { error, next } = await searchParams;
  return <Login lang="en" error={error} next={next} />;
}
