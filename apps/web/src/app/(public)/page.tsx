import type { Metadata } from 'next';
import { LandingScreen } from '@/features/landing/components/LandingScreen';
import { ACCESS_TOKEN_KEY } from '@/shared/hooks/useLocalStorage';

// 검색에 나오는 화면은 랜딩뿐이라 여기만 서비스 설명을 제목에 넣는다.
export const metadata: Metadata = {
  title: '모아잡 | 채용 공고 관리 서비스',
  alternates: { canonical: '/' },
};

// 로그인한 사람은 대시보드로 보낸다. 리프레시 쿠키는 Path 가 /api/auth 라 서버가 볼 수 없어,
// 브라우저에 남은 토큰을 랜딩을 그리기 전에 확인한다.
const LOGGED_IN_REDIRECT_SCRIPT = `try {
  if (localStorage.getItem('${ACCESS_TOKEN_KEY}')) location.replace('/jobs');
} catch {}`;

const LandingPage = () => {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: LOGGED_IN_REDIRECT_SCRIPT }} />
      <LandingScreen />
    </>
  );
};

export default LandingPage;
