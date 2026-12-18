import type { CSSProperties, ReactNode } from 'react';
import type { TrackId } from '@/lib/marketing';

const at = (i: number) => ({ '--i': i }) as CSSProperties;

/** People drop in at the top, clear of the words; fewer get through each stage. `far` is the last stage each one reaches. */
const people = [[84, 1], [122, 3], [226, 1], [196, 3], [108, 2], [212, 2], [98, 1], [130, 3]] as const;
const posts = [1, 3, 5, 8, 9, 12, 14];

/** A small looping picture of what each marketing track teaches (320 x 168). */
const SCENES: Record<TrackId, ReactNode> = {
  funnel: (
    <>
      <path fill="#d3ff5b" d="M62 44h196l-18 32H80z" /><path fill="#9fce45" d="M84 82h152l-18 32H102z" /><path fill="#fff" d="M106 120h108l-16 30h-76z" />
      <g className="xp-words"><text x="160" y="65">TOFU</text><text x="160" y="103">MOFU</text><text x="160" y="140">BOFU</text></g>
      {people.map(([x, far], i) => <circle key={x} className={`xp-drop xp-far-${far}`} style={at(i)} cx={x} cy="20" r="6" />)}
    </>
  ),
  content: (
    <>
      <rect x="58" y="20" width="204" height="130" rx="14" fill="#fff" /><path fill="#244f28" d="M72 20h176a14 14 0 0 1 14 14v10H58V34a14 14 0 0 1 14-14z" />
      <path d="M96 13v14M224 13v14" stroke="#244f28" strokeWidth="6" strokeLinecap="round" />
      {Array.from({ length: 15 }, (_, i) => <rect key={i} x={70 + (i % 5) * 37} y={54 + Math.floor(i / 5) * 31} width="32" height="26" rx="6" fill="#f1eeea" />)}
      {posts.map((p, i) => (
        <g key={p} className="xp-post" style={at(i)}>
          <rect x={70 + (p % 5) * 37} y={54 + Math.floor(p / 5) * 31} width="32" height="26" rx="6" fill={i % 3 === 1 ? '#244f28' : '#d3ff5b'} />
          <path transform={`translate(${70 + (p % 5) * 37} ${54 + Math.floor(p / 5) * 31})`} {...(i % 3 === 1 ? { d: 'M12.500 7.500v11l9-5.500z', fill: '#d3ff5b' } : { d: 'M8 10h16M8 16h10', stroke: '#244f28', strokeWidth: 2.5, strokeLinecap: 'round' as const })} />
        </g>
      ))}
    </>
  ),
  seo: (
    <>
      <rect x="50" y="16" width="220" height="32" rx="16" fill="#fff" stroke="#244f28" strokeWidth="2.500" />
      <circle cx="70" cy="31" r="6" fill="none" stroke="#244f28" strokeWidth="2.500" /><path d="m74.500 35.500 5 5" stroke="#244f28" strokeWidth="2.500" strokeLinecap="round" />
      <path className="xp-type" d="M92 32h96" stroke="#244f28" strokeWidth="5" strokeLinecap="round" pathLength={1} />
      {[0, 1].map((i) => (
        <g key={i} className="xp-other"><rect x="50" y={58 + i * 34} width="220" height="28" rx="8" fill="#fff" /><path d={`M64 ${67 + i * 34}h92M64 ${76 + i * 34}h140`} stroke="#cfcbc5" strokeWidth="4" strokeLinecap="round" /></g>
      ))}
      <g className="xp-ours"><rect x="50" y="126" width="220" height="28" rx="8" fill="#d3ff5b" /><path d="M64 135h92M64 144h140" stroke="#244f28" strokeWidth="4" strokeLinecap="round" /><path d="m242 144 7-8 7 8" fill="none" stroke="#244f28" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></g>
    </>
  ),
  media: (
    <>
      <circle cx="104" cy="86" r="56" fill="#fff" />
      {([[0, 0.6, '#244f28'], [0.6, 0.9, '#9fce45'], [0.9, 1, '#d3ff5b']] as const).map(([a, b, color], i) => {
        const p = (t: number) => `${104 + 56 * Math.sin(t * 2 * Math.PI)} ${86 - 56 * Math.cos(t * 2 * Math.PI)}`;
        return <path key={i} className="xp-slice" style={at(i)} fill={color} d={`M104 86L${p(a)}A56 56 0 ${b - a > 0.5 ? 1 : 0} 1 ${p(b)}z`} />;
      })}
      <circle cx="104" cy="86" r="24" fill="#f1eeea" />
      {[0, 1, 2, 3].map((w) => <rect key={w} className="xp-bar" style={at(w)} x={188 + w * 26} y={150 - [44, 60, 96, 70][w]} width="18" height={[44, 60, 96, 70][w]} rx="5" fill={w === 2 ? '#244f28' : '#d3ff5b'} />)}
      <path d="M182 152h112" stroke="#244f28" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
};

export function TrackScene({ id }: { id: TrackId }) {
  return <svg className={`xp-scene xp-scene-${id}`} viewBox="0 0 320 168" aria-hidden="true"><g className="xp-zoom">{SCENES[id]}</g></svg>;
}
