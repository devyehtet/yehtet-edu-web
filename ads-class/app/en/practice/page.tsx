import { Practice, practiceMetadata } from '@/views/Practice';

export const metadata = practiceMetadata('en');

export default function Page() {
  return <Practice lang="en" />;
}
