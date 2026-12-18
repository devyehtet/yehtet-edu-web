'use client';

import type { ReactNode } from 'react';
import { registerShan } from '@/lib/shan';
import texts from '@/lib/shan.json';

registerShan(texts);

/** Around every Shan page, so the interactive parts have the Shan texts in the browser too. */
export const ShanTexts = ({ children }: { children: ReactNode }) => children;
