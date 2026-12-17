import { MarketingHub, marketingMetadata } from '@/views/marketing/Marketing';
export const metadata = marketingMetadata('en');
export default function Page() { return <MarketingHub lang="en" />; }
