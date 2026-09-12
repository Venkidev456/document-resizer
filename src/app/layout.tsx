import type { Metadata } from 'next';
import React from 'react';
import '../styles/globals.css';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.kbsnap.in'),
  title: 'KbSnap.in — Exam Photo & Signature Resizer',
  description: 'Free client-side photo and signature resizer for Indian government exams. 100% local, no uploads to servers.',
  keywords: 'exam photo resizer, signature cropper, SSC, NEET, UPSC, exam portal',
  alternates: {
    canonical: 'https://www.kbsnap.in',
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
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <div className="min-h-screen bg-slate-50">
          {children}
        </div>
      </body>
    </html>
  );
}
