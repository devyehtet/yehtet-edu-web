import '@/lib/shan-texts';
import { Progress, progressMetadata } from '@/views/Progress';

export const metadata = progressMetadata('shn');

export default function Page() {
  return <Progress lang="shn" />;
}
