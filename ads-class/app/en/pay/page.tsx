import { redirect } from 'next/navigation';
import { currentSession } from '@/lib/signedIn';
import { Pay } from '@/views/Pay';
export default async function Page() {
  const session = await currentSession();
  if (!session) redirect('/en/login/');
  return <Pay lang="en" session={session} />;
}
