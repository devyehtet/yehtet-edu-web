import '@/lib/shan-texts';
import { Platforms, platformsMetadata } from '@/views/Platforms';

export const metadata = platformsMetadata('shn');

export default function Page() {
  return <Platforms lang="shn" />;
}
