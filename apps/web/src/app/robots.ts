import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/shared/constants/site';

// 로그인 뒤 화면은 여기서 막지 않는다. 막으면 구글이 그 화면의 noindex 를 읽지 못해 주소만 검색에 남을 수 있다.
const robots = (): MetadataRoute.Robots => ({
  rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/oauth2/', '/relay/'] },
  sitemap: `${SITE_URL}/sitemap.xml`,
});

export default robots;
