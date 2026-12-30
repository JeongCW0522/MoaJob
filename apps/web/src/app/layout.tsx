import type { Metadata } from 'next';
import { GoogleAnalytics } from '@next/third-parties/google';
import localFont from 'next/font/local';
import './globals.css';
import clsx from 'clsx';
import { QueryProvider } from '@/app/_providers/QueryProvider';
import { Toaster } from '@/shared/components/Toast/Toaster';
import { SITE_URL } from '@/shared/constants/site';

// 용량을 줄이려고 상용 한글 2,350자(KS X 1001)와 라틴·기호만 남긴 파일이다. 빠진 글자는 시스템 글꼴로 나온다.
const pretendardJP = localFont({
  src: '../assets/fonts/PretendardJPVariable.subset.woff2',
  display: 'swap',
  weight: '100 900',
  variable: '--font-pretendard-jp',
});

// 운영 배포에만 값을 넣어 개발과 미리보기 접속이 통계에 섞이지 않게 한다.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

const SHARE_TITLE = '모아잡 | 흩어진 채용 공고, 한 곳에 모아잡';
const DESCRIPTION =
  '여러 채용 사이트의 공고를 모으고 마감일부터 전형 결과, 자기소개서, 면접 준비까지 관리하는 채용 공고 관리 서비스, 모아잡';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: '모아잡',
  description: DESCRIPTION,
  applicationName: '모아잡',
  manifest: '/manifest.json',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: '모아잡' },
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    siteName: '모아잡',
    title: SHARE_TITLE,
    description: DESCRIPTION,
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: SHARE_TITLE }],
  },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/favicon.ico', apple: '/apple-touch-icon.png' },
  verification: {
    google: '1eU3wQ29GsHEvi6OM9t8vGzNsedS4wTt8u3pMC5J_8A',
    other: { 'naver-site-verification': '33dc98d39ee52ba18d3980e0e273d31094451b11' },
  },
};

// 스크롤 잠금 때 비워 둘 스크롤바 폭을 잰다. 브라우저 확대로 폭이 바뀌어 resize 때 다시 잰다.
const SCROLLBAR_WIDTH_SCRIPT = `(() => {
  const set = () => {
    const probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;top:-100px;width:100px;height:100px;overflow:scroll';
    document.documentElement.append(probe);
    document.documentElement.style.setProperty('--scrollbar-width', probe.offsetWidth - probe.clientWidth + 'px');
    probe.remove();
  };
  set();
  addEventListener('resize', set);
})();`;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // 위 스크립트가 hydration 전에 html 의 style 을 바꿔서 경고를 끈다.
    <html lang='ko' className={clsx(pretendardJP.variable, 'antialiased')} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCROLLBAR_WIDTH_SCRIPT }} />
      </head>
      <body>
        <QueryProvider>{children}</QueryProvider>
        <Toaster />
        {GA_ID && <GoogleAnalytics gaId={GA_ID} />}
      </body>
    </html>
  );
}
