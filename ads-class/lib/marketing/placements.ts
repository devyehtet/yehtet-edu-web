/*
 * Ad placements a learner can tick for a channel. The names are the short forms planners write in a media plan.
 * The placement field stays one comma-separated text, so the table, copy text and Excel file need no change.
 */
export const placementGroups = {
  Meta: ['FB Feed', 'IG Feed', 'FB Reels', 'IG Reels', 'FB Stories', 'IG Stories', 'IG Explore', 'FB Marketplace', 'FB Video Feeds', 'FB Search', 'Messenger', 'Threads', 'Audience Network', 'Advantage+ Placements'],
  TikTok: ['In-feed', 'Spark Ads', 'TopView', 'Search Ads', 'Pangle', 'Global App Bundle', 'Lemon8'],
  YouTube: ['Skippable', 'Non-skippable', '6s Bumper', 'In-feed video', 'Shorts', 'Masthead'],
  Google: ['Search', 'Search Partners', 'GDN Responsive Display', 'GDN Remarketing', 'Gmail', 'Discover', 'Demand Gen', 'Performance Max', 'Maps'],
  Programmatic: ['Display inventory', 'Native', 'Online video', 'CTV', 'Audio', 'Mobile in-app', '300x250 Banner', '728x90 Banner'],
  LinkedIn: ['Feed', 'Sponsored Messaging', 'Right rail', 'LinkedIn Audience Network'],
} as const;
export type PlacementGroup = keyof typeof placementGroups;

/** Which placement list fits a channel name, or null when the name gives no clue. YouTube is checked before Google. */
export function placementGroup(channel: string): PlacementGroup | null {
  const n = channel.toLowerCase();
  if (/youtube|\byt\b/.test(n)) return 'YouTube';
  if (/meta|facebook|instagram|messenger|threads|\bfb\b|\big\b/.test(n)) return 'Meta';
  if (/tiktok|pangle/.test(n)) return 'TikTok';
  if (/programmatic|\bdsp\b|\bdv360\b/.test(n)) return 'Programmatic';
  if (/google|\bgdn\b|\bpmax\b|search|display/.test(n)) return 'Google';
  if (/linkedin/.test(n)) return 'LinkedIn';
  return null;
}

/** Splits a placement text into the ticked choices and whatever else the learner typed. Typing in progress, such as a trailing space, is kept. */
export function splitPlacements(value: string, choices: readonly string[]) {
  const tokens = value.split(',');
  const chosen = tokens.map(x => x.trim()).filter(x => choices.includes(x));
  const other = tokens.filter(x => !choices.includes(x.trim())).join(',').replace(/^[\s,]+/, '');
  return { chosen, other };
}

export const joinPlacements = (chosen: readonly string[], other: string) =>
  [chosen.join(', '), other].filter(s => s !== '').join(', ');

/** Ticks a choice on or off, keeping the order the learner picked them in. */
export function togglePlacement(value: string, choices: readonly string[], pick: string) {
  const { chosen, other } = splitPlacements(value, choices);
  return joinPlacements(chosen.includes(pick) ? chosen.filter(x => x !== pick) : [...chosen, pick], other);
}
