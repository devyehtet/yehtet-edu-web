'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Words } from './Words';

export interface Goal {
  want: string;
  /** Lesson that teaches it. */
  name: string;
  href: string;
  picture: ReactNode;
  /** The teacher's answer, one message per choice, straight from the lesson. */
  replies: ReactNode[];
}

const REPLY_MS = 750;

/** Ask for a goal and the teacher answers with the choices that lead to it. */
export function GoalChat({ goals, title, text, open, teacher, all }: { goals: Goal[]; title: string; text: string; open: string; teacher: ReactNode; all: ReactNode }) {
  const [at, setAt] = useState(0);
  /* The first answer is there from the start. Later ones arrive a message at a time. */
  const [shown, setShown] = useState(Infinity);
  const chat = useRef<HTMLDivElement>(null);
  const goal = goals[at];
  const total = goal.replies.length + 1;

  useEffect(() => {
    if (shown >= total) return;
    const timer = setTimeout(() => setShown((n) => n + 1), REPLY_MS);
    return () => clearTimeout(timer);
  }, [shown, total]);

  const ask = (i: number) => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setAt(i);
    setShown(still ? Infinity : 0);
    /* On a phone the chat sits below the questions. */
    chat.current?.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
  };

  return (
    <section className="ask" aria-labelledby="ask">
      <div className="ask-pick">
        <h2 id="ask">{title}</h2>
        <p>{text}</p>
        <ul>
          {goals.map((g, i) => (
            <li key={g.want}><button type="button" aria-pressed={i === at} aria-controls="chat" onClick={() => ask(i)}><Words>{g.want}</Words></button></li>
          ))}
        </ul>
        <p className="ask-all">{all}</p>
      </div>
      <div className="chat" id="chat" ref={chat} aria-live="polite">
        <p className="me" key={at}><Words>{goal.want}</Words></p>
        <div className="teacher">
          <span className="face" aria-hidden="true">{teacher}</span>
          <div>
            {goal.replies.slice(0, shown).map((reply, i) => <p className="you" key={`${at}/${i}`}>{reply}</p>)}
            {shown >= total
              ? <Link className="you card" key={`${at}/card`} href={goal.href}>{goal.picture}<small>{goal.name}</small><b>{open} →</b></Link>
              : <p className="you dots" aria-hidden="true"><i /><i /><i /></p>}
          </div>
        </div>
      </div>
    </section>
  );
}
