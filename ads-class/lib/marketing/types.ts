import type { Written } from '../lang';
export type LocalText = Record<Written, string>;
export const copy = (my: string, en: string): LocalText => ({ my, en });
export type TrackId = 'funnel' | 'content' | 'seo' | 'media';
export interface MarketingLesson {
  id: string; title: LocalText; intro: LocalText; steps: LocalText[]; example: LocalText; task: LocalText;
}
export interface MarketingTrack {
  id: TrackId; name: string; title: LocalText; summary: LocalText; outcome: LocalText;
  lessons: MarketingLesson[]; related: { path: string; name: string }[];
  sources: { name: string; url: string }[];
}
