import { Platform, platformMetadata, platformParams } from '@/views/Platform';
import type { PlatformParams } from '@/views/Platform';

export const dynamicParams = false;
export const generateStaticParams = platformParams;
export const generateMetadata = ({ params }: PlatformParams) => platformMetadata('en', params);

export default function Page({ params }: PlatformParams) {
  return <Platform lang="en" params={params} />;
}
