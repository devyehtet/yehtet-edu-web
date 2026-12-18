import { Platform, platformMetadata, platformParams } from '@/views/Platform';
import type { PlatformParams } from '@/views/Platform';

export const dynamicParams = false;
export const generateStaticParams = platformParams;
export const generateMetadata = ({ params }: PlatformParams) => platformMetadata('my', params);

export default function Page({ params }: PlatformParams) {
  return <Platform lang="my" params={params} />;
}
