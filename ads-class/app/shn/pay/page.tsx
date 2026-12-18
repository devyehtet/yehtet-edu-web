import '@/lib/shan-texts';
import { redirect } from 'next/navigation';
import { currentSession } from '@/lib/signedIn';
import { Pay } from '@/views/Pay';
export default async function Page() {
  const session = await currentSession();
  if (!session) redirect('/shn/login/');
  return <Pay lang="shn" session={session} />;
}
