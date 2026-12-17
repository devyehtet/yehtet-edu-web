import { Progress, progressMetadata } from '@/views/Progress';

export const metadata = progressMetadata('en');

export default function Page() {
  return <Progress lang="en" />;
}
