import '@/lib/shan-texts';
import { MarketingHub, marketingMetadata } from '@/views/marketing/Marketing';
export const metadata = marketingMetadata('shn');
export default function Page() { return <MarketingHub lang="shn" />; }
