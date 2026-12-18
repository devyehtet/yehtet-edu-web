import type { ReactNode } from 'react';

/*
 * Lesson card pictures: the real logos of the services a lesson uses, with a small sign for what it is about.
 * Logo files are in public/logos (from the CC0 sets "logos" and "simple-icons"). The logos belong to their owners.
 */
export type LogoName = 'meta' | 'facebook' | 'instagram' | 'messenger' | 'whatsapp' | 'google' | 'google-ads' | 'youtube' | 'gmail' | 'maps' | 'analytics' | 'tag-manager' | 'play' | 'app-store' | 'tiktok';
const file = (name: LogoName) => `/logos/${name}.svg`;

/* Signs on a 24 x 24 grid. */
const SIGNS = {
  megaphone: <path d="M4 10v4h3l8 4V6l-8 4zM18 9.500a4 4 0 0 1 0 5M7 14l1.500 5" />,
  cursor: <path d="m6 4 13 7-5.500 2L11 19z" />,
  funnel: <path d="M4 5h16l-6 7.500V19l-4-2v-4.500z" />,
  bag: <path d="M5 8h14l1 12H4zM8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500" />,
  code: <path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14" />,
  back: <path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v5h5M12 8v4l3 2" />,
  coin: <><circle cx="12" cy="12" r="8.500" /><path d="M14.800 9.200c-.8-1.600-5.400-1.700-5.400.5 0 2.500 5.600 1.500 5.600 4.300 0 2.400-5 2.400-6 .5M12 6.200v11.600" /></>,
  grid: <path d="M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z" />,
  shield: <path d="M12 3.500 19 6v6c0 4.500-3 7-7 8.500C8 19 5 16.500 5 12V6zM8.800 12l2.300 2.300 4.200-4.600" />,
  person: <><circle cx="12" cy="8" r="4" /><path d="M4.500 20c.5-4.500 3.500-6.500 7.500-6.500s7 2 7.500 6.500" /></>,
  play: <path d="M7 4.500v15l12.500-7.500z" />,
  chat: <path d="M4 5h16v11h-9l-4.500 4v-4H4zM8 9.500h8M8 12.500h5" />,
  live: <><circle cx="12" cy="12" r="2.500" /><path d="M7.500 7.500a6.500 6.500 0 0 0 0 9M16.500 7.500a6.500 6.500 0 0 1 0 9M4.500 4.800a10.500 10.500 0 0 0 0 14.400M19.500 4.800a10.500 10.500 0 0 1 0 14.400" /></>,
  heart: <path d="M12 20C6 15.500 3.500 12.500 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 3.500-2.500 6.500-8.500 11z" />,
  form: <path d="M5 3.500h14v17H5zM8.500 8h7M8.500 12h7M8.500 16h4" />,
  camera: <path d="M3.500 7h11v10h-11zM14.500 11l6-3.500v9l-6-3.500" />,
  spark: <path d="M13.500 3 5 13.500h5.500L9.500 21 19 10h-6z" />,
  key: <><circle cx="8" cy="12" r="4" /><path d="M12 12h9M17 12v4M20.500 12v3" /></>,
  image: <><path d="M3.500 5h17v14h-17zM4 17l5-5.500 4 4 3-2.500 4 3.500" /><circle cx="15.500" cy="9" r="1.500" /></>,
  phone: <path d="M7 2.500h10v19H7zM10.500 18.500h3" />,
};
type Sign = keyof typeof SIGNS;

const COLORS = { meta: ['#e3edff', '#0866ff'], google: ['#e8f0fe', '#1a73e8'], tiktok: ['#e4f6f6', '#161823'] } as const;
type PlatformId = keyof typeof COLORS;

/** A white tile with a logo, centred on x, y. */
const tile = (name: LogoName, x: number, y: number, size: number) => (
  <g key={name + x}>
    <rect x={x - size / 2} y={y - size / 2 + 1} width={size} height={size} rx={size * 0.24} fill="#0f2a52" opacity=".1" />
    <rect x={x - size / 2} y={y - size / 2} width={size} height={size} rx={size * 0.24} fill="#fff" />
    <image href={file(name)} x={x - size * 0.31} y={y - size * 0.31} width={size * 0.62} height={size * 0.62} />
  </g>
);
const sign = (name: Sign, x: number, y: number, size: number, color: string) => (
  <g key={name}>
    <rect x={x - size / 2} y={y - size / 2} width={size} height={size} rx={size * 0.24} fill={color} />
    <g transform={`translate(${x - size * 0.3} ${y - size * 0.3}) scale(${(size * 0.6) / 24})`} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{SIGNS[name]}</g>
  </g>
);
type Draw = (color: string) => ReactNode;
/** One logo next to the sign of what the lesson does. */
const pair = (logo: LogoName, what: Sign): Draw => (c) => <>{tile(logo, 34, 30, 27)}{sign(what, 66, 30, 27, c)}</>;
const row = (...logos: LogoName[]): Draw => () => logos.map((l, i) => tile(l, 50 + (i - (logos.length - 1) / 2) * (logos.length > 2 ? 24 : 32), 30, logos.length > 2 ? 21 : 27));
/** The sign on top, the logos it works with below. */
const under = (what: Sign, ...logos: LogoName[]): Draw => (c) => <>{sign(what, 50, 19, 23, c)}{logos.map((l, i) => tile(l, 50 + (i - (logos.length - 1) / 2) * 20, 45, 16))}</>;
/** One service in the middle, joined to the others. */
const hub = (main: LogoName, ...logos: LogoName[]): Draw => (c) => (
  <><path d="M24 15 50 30 76 15M24 45l26-15 26 15" fill="none" stroke={c} strokeWidth="1.500" opacity=".35" />{logos.map((l, i) => tile(l, i % 2 ? 76 : 24, i < 2 ? 15 : 45, 17))}{tile(main, 50, 30, 27)}</>
);
const searchBar = (y: number) => (
  <><rect x="16" y={y} width="68" height="15" rx="7.500" fill="#fff" /><image href={file('google')} x="20" y={y + 3.2} width="8.600" height="8.600" /><path d={`M33 ${y + 7.5}h26`} stroke="#5f6368" strokeWidth="2.200" strokeLinecap="round" /><circle cx="75" cy={y + 6.8} r="2.800" fill="none" stroke="#4285f4" strokeWidth="1.500" /><path d={`m77.200 ${y + 9} 2 2`} stroke="#4285f4" strokeWidth="1.500" strokeLinecap="round" /></>
);
const versus: Draw = (c) => (
  <>{(['A', 'B'] as const).map((l, i) => (
    <g key={l} transform={`translate(${19 + i * 34} 6)`}>
      <rect width="28" height="48" rx="4" fill="#fff" /><image href={file('facebook')} x="3" y="3" width="6" height="6" /><path d="M11 6h11" stroke="#ccd3df" strokeWidth="2" strokeLinecap="round" />
      <rect x="3" y="12" width="22" height="21" rx="2" fill={i ? '#42b72a' : c} /><text x="14" y="27.500" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700">{l}</text>
      <path d="M4 38h20M4 43h12" stroke="#ccd3df" strokeWidth="2" strokeLinecap="round" />
    </g>
  ))}</>
);

const COVERS: Record<PlatformId, Record<string, Draw>> = {
  meta: {
    business: hub('meta', 'facebook', 'instagram', 'messenger', 'whatsapp'),
    engagement: row('messenger', 'instagram', 'whatsapp'),
    pixel: pair('meta', 'code'),
    traffic: under('cursor', 'facebook', 'instagram'),
    sales: under('bag', 'facebook', 'instagram'),
    awareness: under('megaphone', 'facebook', 'instagram'),
    leads: under('funnel', 'facebook', 'messenger', 'instagram'),
    app: row('app-store', 'play'),
    abtest: versus,
    retargeting: pair('facebook', 'back'),
    bidding: pair('meta', 'coin'),
    catalog: under('grid', 'facebook', 'instagram'),
    special: pair('meta', 'shield'),
  },
  google: {
    search: () => <>{searchBar(10)}<rect x="16" y="30" width="68" height="23" rx="3" fill="#fff" /><image href={file('google-ads')} x="20" y="34" width="7" height="7" /><path d="M31 37.500h32" stroke="#1a73e8" strokeWidth="2.600" strokeLinecap="round" /><path d="M21 45h56M21 49h36" stroke="#ccd3df" strokeWidth="1.800" strokeLinecap="round" /></>,
    keywords: (c) => <>{searchBar(8)}{sign('key', 50, 41, 25, c)}</>,
    pmax: hub('google-ads', 'youtube', 'gmail', 'google', 'maps'),
    demandgen: row('youtube', 'google', 'gmail'),
    shopping: pair('google', 'bag'),
    video: pair('youtube', 'play'),
    display: pair('google-ads', 'image'),
    app: pair('play', 'phone'),
    account: pair('google-ads', 'person'),
    conversion: row('google-ads', 'tag-manager', 'analytics'),
    bidding: pair('google-ads', 'coin'),
  },
  tiktok: {
    account: pair('tiktok', 'person'),
    'promote-views': pair('tiktok', 'play'),
    'promote-leads': pair('tiktok', 'chat'),
    'promote-sales': pair('tiktok', 'live'),
    reach: pair('tiktok', 'megaphone'),
    videoviews: pair('tiktok', 'play'),
    traffic: pair('tiktok', 'cursor'),
    community: pair('tiktok', 'heart'),
    leads: pair('tiktok', 'form'),
    app: row('tiktok', 'app-store', 'play'),
    sales: pair('tiktok', 'bag'),
    video: pair('tiktok', 'camera'),
    spark: pair('tiktok', 'spark'),
    pixel: pair('tiktok', 'code'),
  },
};

export function Cover({ platform, topic }: { platform: string; topic: string }) {
  const id = platform as PlatformId;
  const draw = COVERS[id]?.[topic];
  if (!draw) throw new Error(`No card picture for ${platform}/${topic}. Add it to components/covers.tsx`);
  const [back, color] = COLORS[id];
  return <svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill={back} d="M0 0h100v60H0z" />{draw(color)}</svg>;
}

export function Logo({ name }: { name: LogoName }) {
  return <img src={file(name)} alt="" width="34" height="34" />;
}
