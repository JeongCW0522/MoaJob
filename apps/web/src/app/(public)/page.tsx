import type { Metadata } from 'next';
import { LandingScreen } from '@/features/landing/components/LandingScreen';
import { SITE_URL } from '@/shared/constants/site';
import { ACCESS_TOKEN_KEY } from '@/shared/hooks/useLocalStorage';

// 검색에 나오는 화면은 랜딩뿐이라 여기만 서비스 설명을 제목에 넣는다.
export const metadata: Metadata = {
  title: '모아잡 | 채용 공고 관리 서비스',
  alternates: { canonical: '/' },
};

// 구글 검색 결과에 주소 대신 사이트 이름이 나오게 한다. 구글은 이 값을 홈 화면에서만 읽는다.
const WEBSITE_JSON_LD = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: '모아잡',
  url: `${SITE_URL}/`,
});

// 로그인한 사람은 대시보드로 보낸다. 리프레시 쿠키는 Path 가 /api/auth 라 서버가 볼 수 없어,
// 브라우저에 남은 토큰을 랜딩을 그리기 전에 확인한다.
const LOGGED_IN_REDIRECT_SCRIPT = `try {
  if (localStorage.getItem('${ACCESS_TOKEN_KEY}')) location.replace('/jobs');
} catch {}`;

const LandingPage = () => {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: LOGGED_IN_REDIRECT_SCRIPT }} />
      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: WEBSITE_JSON_LD }} />
      <LandingScreen />
    </>
  );
};

export default LandingPage;
