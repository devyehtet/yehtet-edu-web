import '@/lib/shan-texts';
import { signedIn } from '@/lib/signedIn';
import { Home } from '@/views/Home';
import { Welcome } from '@/views/Welcome';

/** The home address shows the welcome page until the visitor signs in, and the lessons home after. */
export default async function Page() {
  return (await signedIn()) ? <Home lang="shn" /> : <Welcome lang="shn" />;
}
