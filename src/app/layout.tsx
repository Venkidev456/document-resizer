import type { Metadata } from 'next';
import React from 'react';
import '../styles/globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import GoogleAdsense from '@/components/GoogleAdsense';
import { SITE_URL } from '../lib/site';
import { getNoindexPaths } from '@/lib/indexing';

const NOINDEX_PATHS = getNoindexPaths();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Exam Photo Resizer & Signature Tool | Free Online | KbSnap',
  description: 'Resize exam photos and signatures for SSC, NEET, UPSC, IBPS and other Indian government forms. 100% client-side and private.',
  keywords: 'exam photo resizer, signature resize, SSC photo resize, NEET photo size, document resize',
  authors: [{ name: 'KbSnap.in', url: '/' }],
  manifest: '/manifest.webmanifest',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon.svg', sizes: '256x256', type: 'image/svg+xml' },
    ],
    apple: '/kbsnap-icon.svg',
  },
  openGraph: {
    title: 'KbSnap.in — Exam Photo & Signature Resizer',
    description: 'Crop and compress your exam photos to exact spec. Client-side only, never uploaded.',
    type: 'website',
    locale: 'en_IN',
    siteName: 'KbSnap.in',
    url: '/',
    images: [
      {
        url: '/kbsnap-social.png',
        width: 1200,
        height: 630,
        alt: 'KbSnap.in exam photo and signature resizer',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KbSnap.in — Exam Photo & Signature Resizer',
    description: 'Crop and compress exam photos to exact specifications without uploading them.',
    images: ['/kbsnap-social.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <GoogleAdsense excludedPaths={NOINDEX_PATHS} />
      </head>
      <body>
        <GoogleAnalytics />
        <Navbar />
        <div className="min-h-screen bg-slate-50">
          {children}
        </div>
        <Footer />
      </body>
    </html>
  );
}
