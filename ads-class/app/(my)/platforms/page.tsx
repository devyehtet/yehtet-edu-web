import { Platforms, platformsMetadata } from '@/views/Platforms';

export const metadata = platformsMetadata('my');

export default function Page() {
  return <Platforms lang="my" />;
}
