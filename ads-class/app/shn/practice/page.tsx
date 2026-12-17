import '@/lib/shan-texts';
import { Practice, practiceMetadata } from '@/views/Practice';

export const metadata = practiceMetadata('shn');

export default function Page() {
  return <Practice lang="shn" />;
}
