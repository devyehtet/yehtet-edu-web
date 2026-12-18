import '@/lib/shan-texts';
import type { ReactNode } from 'react';
import { ShanTexts } from '@/components/ShanTexts';
import { Shell, shellMetadata } from '@/views/Shell';

/** A draft: search engines are asked to leave it out until a Shan reader has checked it. */
export const metadata = { ...shellMetadata('shn'), robots: { index: false, follow: false } };

export default function Layout({ children }: { children: ReactNode }) {
  return <ShanTexts><Shell lang="shn">{children}</Shell></ShanTexts>;
}
