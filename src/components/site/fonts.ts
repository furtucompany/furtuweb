import { Anton } from 'next/font/google';

// The tall condensed face for the opening screen's big headlines. Served from the site itself
// (next/font downloads it at build time), so the font-src 'self' rule still holds.
export const display = Anton({ weight: '400', subsets: ['latin'], variable: '--font-display', display: 'swap' });
