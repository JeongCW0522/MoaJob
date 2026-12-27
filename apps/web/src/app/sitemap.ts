import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/shared/constants/site';

// 검색에 나와야 하는 화면은 랜딩뿐이다. 나머지는 로그인이 필요해 noindex 다.
const sitemap = (): MetadataRoute.Sitemap => [{ url: SITE_URL }];

export default sitemap;
