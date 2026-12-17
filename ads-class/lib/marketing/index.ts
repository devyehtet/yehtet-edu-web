import { funnelTrack } from './funnel';
import { contentTrack } from './content';
import { seoTrack } from './seo';
export type { TrackId, MarketingLesson, MarketingTrack, LocalText } from './types';
export const marketingTracks = [funnelTrack, contentTrack, seoTrack];
export const findMarketingTrack = (id: string) => marketingTracks.find(t => t.id === id);
