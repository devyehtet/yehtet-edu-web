export const googleAdsEcosystemVideoUrl = 'https://vimeo.com/1245528625?share=copy&fl=sv&fe=ci';
export const googleAdsKeywordResearchVideoUrl = 'https://vimeo.com/1258016392?share=copy&fl=sv&fe=ci';
const keywordResearchRevision = 'google-ads-keyword-research-planning-2026-12-26';
const googleAdsRevision = 'google-ads-ecosystem-2026-11-11';

export function getPublishedVideoUpdate(courseTitle: string, id: string, storedRevision?: string) {
  if (courseTitle !== 'Digital Marketing Beginner to Professional') return {};
  if (id === 'm4-l2-keyword-research-planning' && storedRevision !== keywordResearchRevision) {
    return { videoUrl: googleAdsKeywordResearchVideoUrl, videoRevision: keywordResearchRevision };
  }
  if (id !== 'm4-l2' || storedRevision === googleAdsRevision) return {};
  return { videoUrl: googleAdsEcosystemVideoUrl, videoRevision: googleAdsRevision };
}
