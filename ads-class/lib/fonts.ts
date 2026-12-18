import { Inter_Tight, Noto_Sans_Myanmar } from 'next/font/google';

/* Downloaded at build time and served with the site, so every phone shows the same letters. */
const latin = Inter_Tight({ subsets: ['latin'], variable: '--f-latin' });
const burmese = Noto_Sans_Myanmar({ subsets: ['myanmar'], weight: ['400', '600', '700'], variable: '--f-burmese' });

export const fonts = [latin, burmese].map((f) => f.variable).join(' ');
