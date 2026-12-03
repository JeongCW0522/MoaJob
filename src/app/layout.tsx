import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import clsx from 'clsx';
import { QueryProvider } from '@/app/_providers/QueryProvider';
import { Toaster } from '@/shared/components/Toast/Toaster';

const pretendardJP = localFont({
  src: '../assets/fonts/PretendardJPVariable.woff2',
  display: 'swap',
  weight: '100 900',
  variable: '--font-pretendard-jp',
});

export const metadata: Metadata = {
  title: 'MoaJob',
  description: '채용 공고 관리 서비스',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang='ko' className={clsx(pretendardJP.variable, 'antialiased')}>
      <body>
        <QueryProvider>{children}</QueryProvider>
        <Toaster />
      </body>
    </html>
  );
}
