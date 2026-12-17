import { Platforms, platformsMetadata } from '@/views/Platforms';

export const metadata = platformsMetadata('en');

export default function Page() {
  return <Platforms lang="en" />;
}
