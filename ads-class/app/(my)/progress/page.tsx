import { Progress, progressMetadata } from '@/views/Progress';

export const metadata = progressMetadata('my');

export default function Page() {
  return <Progress lang="my" />;
}
