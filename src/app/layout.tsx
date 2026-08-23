/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
import type { Metadata } from 'next';
import './globals.css';
import { Geist, Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import { cn } from "@/lib/utils";
import SmoothScroll from '@/components/SmoothScroll';

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], weight: '700', variable: '--font-space-grotesk' });
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-inter' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-jetbrains-mono' });

export const metadata: Metadata = {
  title: 'AI Advanced Gen — AI Systems for Modern Business',
  description:
    'AI Advanced Gen builds custom AI systems for ambitious businesses worldwide — intelligent websites to autonomous agent pipelines. We work with any business, anywhere.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn("font-sans", geist.variable, spaceGrotesk.variable, inter.variable, jetbrainsMono.variable)}
    >
      <body><SmoothScroll>{children}</SmoothScroll></body>
    </html>
  );
}
