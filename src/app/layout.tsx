/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
import type { Metadata } from 'next';
import './globals.css';
import { Manrope, Inter, JetBrains_Mono } from "next/font/google";
import { cn } from "@/lib/utils";
import SmoothScroll from '@/components/SmoothScroll';
import { Analytics } from '@vercel/analytics/next';

const manrope = Manrope({ subsets: ['latin'], weight: '700', variable: '--font-manrope' });
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-inter' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-jetbrains-mono' });

const TITLE = 'AI Advanced Gen — AI Systems for Modern Business';
const DESCRIPTION =
  'AI Advanced Gen builds custom AI systems for ambitious businesses worldwide — intelligent websites to autonomous agent pipelines. We work with any business, anywhere.';

export const metadata: Metadata = {
  metadataBase: new URL('https://aiadvancedgen.com'),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'AI Advanced Gen',
    title: TITLE,
    description: DESCRIPTION,
    locale: 'en_CA',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(manrope.variable, inter.variable, jetbrainsMono.variable)}
    >
      <body>
        <SmoothScroll>{children}</SmoothScroll>
        <Analytics />
      </body>
    </html>
  );
}
