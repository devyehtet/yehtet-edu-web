import { marketingTracks } from '@/lib/marketing';
import { MarketingTrackPage, marketingMetadata } from '@/views/marketing/Marketing';
interface Props { params: Promise<{ track: string }> }
export const dynamicParams = false;
export function generateStaticParams() { return marketingTracks.map(t => ({ track: t.id })); }
export async function generateMetadata({ params }: Props) { return marketingMetadata('en', (await params).track); }
export default async function Page({ params }: Props) { return <MarketingTrackPage lang="en" id={(await params).track} />; }
