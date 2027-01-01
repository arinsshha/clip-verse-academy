import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'ClipWins Academy — Animated Videos for Shorts & Reels',
  description: 'Learn 8 niches of animated videos for YouTube Shorts and Instagram Reels, plus a ready-to-post video library.',
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
