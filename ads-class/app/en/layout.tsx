import type { ReactNode } from 'react';
import { Shell, shellMetadata } from '@/views/Shell';

export const metadata = shellMetadata('en');

export default function Layout({ children }: { children: ReactNode }) {
  return <Shell lang="en">{children}</Shell>;
}
