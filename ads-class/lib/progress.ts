'use client';

import { useMemo, useSyncExternalStore } from 'react';

/*
 * Ticked steps, kept in this browser only. `done` is keyed by
 * "platform/topic/scenario" and holds the ticked step numbers (from 0).
 */
interface Progress { done: Record<string, number[]>; last: string | null; answers: Record<string, number[]> }

const KEY = 'ads-class';
const EMPTY: Progress = { done: {}, last: null, answers: {} };
const listeners = new Set<() => void>();
let memory = ''; // used when the browser blocks storage

const read = () => {
  try { return localStorage.getItem(KEY) ?? memory; } catch { return memory; }
};
const parse = (raw: string): Progress => {
  try { return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY; } catch { return EMPTY; }
};
const update = (change: (p: Progress) => Partial<Progress>) => {
  const p = parse(read());
  memory = JSON.stringify({ ...p, ...change(p) });
  try { localStorage.setItem(KEY, memory); } catch { /* private window */ }
  listeners.forEach((f) => f());
};
const subscribe = (f: () => void) => {
  listeners.add(f);
  addEventListener('storage', f);
  return () => { listeners.delete(f); removeEventListener('storage', f); };
};

export function useProgress() {
  const raw = useSyncExternalStore(subscribe, read, () => '');
  return useMemo(() => parse(raw), [raw]);
}

export const toggleStep = (key: string, step: number) => update(({ done }) => {
  const now = done[key] ?? [];
  return { done: { ...done, [key]: now.includes(step) ? now.filter((x) => x !== step) : [...now, step] } };
});
export const clearSteps = (key: string) => update(({ done }) => ({ done: { ...done, [key]: [] } }));
export const setLast = (path: string) => update(() => ({ last: path }));
export const setAnswers = (guide: string, answers: number[]) => update((p) => ({ answers: { ...p.answers, [guide]: answers } }));

/** Most steps ticked in any one scenario of a topic. Ten means finished. */
export const topicSteps = (p: Progress, platform: string, topic: string) =>
  Math.max(0, ...[0, 1, 2].map((s) => p.done[`${platform}/${topic}/${s}`]?.length ?? 0));
