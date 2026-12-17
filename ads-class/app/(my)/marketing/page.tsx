import { MarketingHub, marketingMetadata } from '@/views/marketing/Marketing';
export const metadata = marketingMetadata('my');
export default function Page() { return <MarketingHub lang="my" />; }
