import { Practice, practiceMetadata } from '@/views/Practice';

export const metadata = practiceMetadata('my');

export default function Page() {
  return <Practice lang="my" />;
}
