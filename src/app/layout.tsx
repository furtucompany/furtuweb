import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { display } from '@/components/site/fonts';
import { getSiteContent } from '@/lib/data';
import { siteUrl } from '@/lib/utils';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

// Titles and descriptions are edited in the admin: Website content → Search & sharing
export async function generateMetadata(): Promise<Metadata> {
  const { seo, general } = await getSiteContent();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: seo.title, template: `%s · ${general.brand}` },
    description: seo.description,
    openGraph: {
      type: 'website',
      siteName: general.brand,
      title: seo.ogTitle || seo.title,
      description: seo.ogDescription || seo.description,
      images: seo.ogImage ? [seo.ogImage] : undefined,
    },
    twitter: { card: 'summary_large_image' },
    formatDetection: { telephone: false, email: false, address: false },
  };
}

export const viewport: Viewport = { themeColor: '#0e0f0d', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
