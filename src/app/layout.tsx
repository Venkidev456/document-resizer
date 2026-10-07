import type { Metadata } from 'next';
import React from 'react';
import '../styles/globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import GoogleAdsense from '@/components/GoogleAdsense';
import { SITE_URL } from '../lib/site';
import { getAdEligiblePaths } from '@/lib/ads';

const AD_PATHS = getAdEligiblePaths();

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
  // No title/description/url here: Next.js fills og:/twitter: title and description from each page's own
  // metadata, so pages that don't set openGraph/twitter don't inherit the exam-resizer text.
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'KbSnap.in',
    images: [
      {
        url: '/kbsnap-social.png',
        width: 1200,
        height: 630,
        alt: 'KbSnap Document Resizer: photo, signature and PDF tools for online forms',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/kbsnap-social.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <GoogleAdsense allowedPaths={AD_PATHS} />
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
