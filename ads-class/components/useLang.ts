'use client';

import { usePathname } from 'next/navigation';
import { langOf } from '@/lib/lang';

/** Language of the page being shown, read from its address. */
export const useLang = () => langOf(usePathname());
