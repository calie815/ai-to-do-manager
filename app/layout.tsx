import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'AI 할 일 관리 서비스',
  description: 'AI가 도와주는 똑똑한 할 일 관리 서비스',
  keywords: ['할 일', '투두', 'AI', '생산성', '작업 관리', '일정 관리'],
  authors: [{ name: 'AI Todo Manager' }],
  creator: 'AI Todo Manager',
  openGraph: {
    title: 'AI 할 일 관리 서비스',
    description: 'AI가 도와주는 똑똑한 할 일 관리 서비스',
    type: 'website',
    locale: 'ko_KR',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI 할 일 관리 서비스',
    description: 'AI가 도와주는 똑똑한 할 일 관리 서비스',
  },
  robots: {
    index: true,
    follow: true,
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
