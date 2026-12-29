export const fullStackOrientation = [
  {
    id: 'full-stack-getting-started-intro',
    title: 'Full Stack Digital Marketer Intro',
    videoUrl: 'https://www.loom.com/share/1499f06283254536a17a15b2c434bb0f',
    outcome: 'Understand the Full Stack Digital Marketer course before starting Level 1.',
    practice: 'Review the course curriculum and prepare your learning goals.',
  },
  {
    id: 'full-stack-getting-started-how-to-learn',
    title: 'How to Learn in Class',
    videoUrl: 'https://www.loom.com/share/8ba883406535481ab2a99135162800f8',
    outcome: 'Prepare to follow the class and organize your learning.',
    practice: 'Prepare your study schedule and a place to keep your class work.',
  },
  {
    id: 'full-stack-getting-started-trust-sources',
    title: 'Trust sources in this order',
    videoUrl: 'https://vimeo.com/1258586221?share=copy&fl=sv&fe=ci',
    outcome: 'Evaluate learning sources using the class trust order.',
    practice: 'Review your learning sources and apply the trust order from this lesson.',
  },
] as const;

export function getLoomEmbedUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== 'https:' || !['loom.com', 'www.loom.com'].includes(url.hostname) || url.username || url.password || url.port) return null;
    const match = url.pathname.match(/^\/(?:share|embed)\/([a-f0-9]{32})\/?$/i);
    return match ? `https://www.loom.com/embed/${match[1].toLowerCase()}` : null;
  } catch {
    return null;
  }
}

export function isSelfReportedOrientation(lesson: { id: string; courseTitle: string; videoUrl: string }): boolean {
  const loomEmbedUrl = getLoomEmbedUrl(lesson.videoUrl);
  return Boolean(loomEmbedUrl) && lesson.courseTitle === 'Full Stack Digital Marketer' && fullStackOrientation.some((item) => (
    item.id === lesson.id && getLoomEmbedUrl(item.videoUrl) === loomEmbedUrl
  ));
}
