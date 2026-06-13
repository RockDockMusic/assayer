import type { Metadata } from 'next';
import { Newsreader, Spline_Sans, Spline_Sans_Mono } from 'next/font/google';
import './globals.css';

const display = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

const body = Spline_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
});

const mono = Spline_Sans_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Assayer, an on-chain authenticity desk',
  description:
    'Assayer is an on-chain authenticity desk. Submit an artifact and its provenance, and an impartial AI examiner certifies it as authentic, questionable, or forgery under validator consensus.',
  openGraph: {
    title: 'Assayer, an on-chain authenticity desk',
    description:
      'Submit an artifact and its provenance. An impartial AI examiner certifies it under validator consensus on GenLayer Bradbury Testnet.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
