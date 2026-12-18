import { Fragment } from 'react';

/** Large Burmese text breaks only where there is a space, never inside a word. */
export const Words = ({ children }: { children: string }) =>
  children.split(' ').map((w, i) => <Fragment key={i}>{i > 0 && ' '}<span className="w">{w}</span></Fragment>);
