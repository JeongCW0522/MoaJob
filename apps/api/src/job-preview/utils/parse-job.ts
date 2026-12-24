import type { JobDraft } from '@/job-preview/types/job-preview.js';

type ParsedJob = Omit<JobDraft, 'source'>;

export const getSource = (hostname: string) => {
  if (hostname.endsWith('wanted.co.kr')) return '원티드';
  if (hostname.endsWith('saramin.co.kr')) return '사람인';
  if (hostname.endsWith('jobkorea.co.kr')) return '잡코리아';
  if (hostname.endsWith('linkareer.com')) return '링커리어';
  return '자사 홈페이지';
};

/** 잡코리아 공고 링크면 공고 번호를, 아니면 undefined 를 준다. */
export const getJobkoreaId = (url: string) => {
  const { hostname, pathname } = new URL(url);
  if (!/(^|\.)jobkorea\.co\.kr$/.test(hostname)) return undefined;
  return /^\/Recruit\/GI_Read\/(\d{1,12})(\/|$)/i.exec(pathname)?.[1];
};

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

const decode = (text: string) =>
  text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (match, entity: string) => {
    if (entity.startsWith('#')) {
      const isHex = entity[1].toLowerCase() === 'x';
      return String.fromCodePoint(isHex ? parseInt(entity.slice(2), 16) : Number(entity.slice(1)));
    }
    return ENTITIES[entity.toLowerCase()] ?? match;
  });

const getMeta = (html: string, key: string) => {
  const attr = new RegExp(`(?:property|name)=["']${key}["']`, 'i');
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    if (!attr.test(tag)) continue;
    const content = /content=(["'])(.*?)\1/i.exec(tag)?.[2];
    return content ? decode(content).trim() || null : null;
  }
  return null;
};

const text = (value: unknown) => (typeof value === 'string' && value.trim()) || null;

// 시간대가 붙은 시각은 한국 날짜로 바꾸고, 없으면 적힌 날짜를 그대로 쓴다. 9999년은 상시 채용이다.
const toDueDate = (value: unknown) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(value)) return null;
  const date = /(Z|[+-]\d\d:?\d\d)$/.test(value)
    ? new Date(value).toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' })
    : value.slice(0, 10);
  return date.startsWith('9999') ? null : date;
};

// 웹의 고용 형태 선택지(EMPLOYMENT_TYPE_OPTIONS)에 맞춘다. 고를 수 없으면 null 로 두어 사용자가 고르게 한다.
// 유형을 못 정해도 포지션에 정규직·신입·경력이 있으면 정규직으로 본다. 다른 고용 형태가 함께 적혀 있으면 제외한다.
const REGULAR_TITLE = /정규직|신입|경력/;
const IRREGULAR_TITLE = /비정규직|인턴|\bintern(ship)?\b|계약|파견|프리랜서|알바|아르바이트/i;
const INTERN_TITLE = /인턴|\bintern(ship)?\b/i;

const toEmploymentType = (value: unknown, title: string) => {
  const types = [value].flat().filter((type) => typeof type === 'string');
  if (INTERN_TITLE.test(title) || types.some((type) => /intern|인턴/i.test(type))) {
    const months = /([36])개월/.exec(title)?.[1];
    if (/전환/.test(title)) return '전환형 인턴';
    if (months) return `${months}개월 인턴`;
  }
  if (types.some((type) => /full_time|정규직/i.test(type))) return '정규직';
  if (types.some((type) => /contract|temporary|계약직/i.test(type))) return '계약직';
  if (types.some((type) => /part_time/i.test(type))) return null;
  return REGULAR_TITLE.test(title) && !IRREGULAR_TITLE.test(title) ? '정규직' : null;
};

interface LdItem {
  '@type'?: string | string[];
  '@graph'?: LdItem[];
  title?: unknown;
  hiringOrganization?: { name?: unknown };
  employmentType?: unknown;
  validThrough?: unknown;
}

// 잡코리아, 원티드, 링커리어와 구조화 데이터를 넣은 회사 홈페이지.
const fromJsonLd = (html: string): ParsedJob | null => {
  for (const [, json] of html.matchAll(
    /<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    let data: LdItem | LdItem[];
    try {
      data = JSON.parse(json);
    } catch {
      continue;
    }
    const items = [data]
      .flat()
      .flatMap((item): LdItem[] => [item, ...[item?.['@graph'] ?? []].flat()]);
    const posting = items.find((item) => [item?.['@type']].flat().includes('JobPosting'));
    if (!posting) continue;
    const position = text(posting.title) ?? '';
    return {
      company: text(posting.hiringOrganization?.name) ?? '',
      position,
      employmentType: toEmploymentType(posting.employmentType, position),
      dueDate: toDueDate(posting.validThrough),
    };
  }
  return null;
};

// og:title 이 "[회사] 포지션(D-27) - 사람인" 모양이고, 마감일은 og:description 에 있다.
const fromSaramin = (html: string): ParsedJob | null => {
  const title = getMeta(html, 'og:title')?.replace(/\s*-\s*사람인$/, '');
  const match =
    title && /^\[(.+?)\]\s*(.+?)(?:\s*\((?:D-\d+|D-day|[^)]*마감|상시[^)]*)\))?$/i.exec(title);
  if (!match) return null;
  const description = getMeta(html, 'og:description') ?? '';
  return {
    company: match[1],
    position: match[2],
    employmentType: toEmploymentType(description, match[2]),
    dueDate: /마감일\s*:\s*(\d{4}-\d{2}-\d{2})/.exec(description)?.[1] ?? null,
  };
};

// 랠릿은 구조화 데이터가 비어 있어 Next.js 가 넣어 둔 페이지 데이터에서 읽는다.
const fromRallit = (html: string): ParsedJob | null => {
  const json = /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/.exec(html)?.[1];
  try {
    const position = json && JSON.parse(json).props?.pageProps?.position;
    if (!position) return null;
    return {
      company: text(position.companyName) ?? '',
      position: text(position.title) ?? '',
      employmentType: toEmploymentType(null, text(position.title) ?? ''),
      dueDate: toDueDate(position.endedAt),
    };
  } catch {
    return null;
  }
};

// 그 밖의 회사 홈페이지는 메타 태그만 믿을 수 있다.
const fromMeta = (html: string): ParsedJob => ({
  company: getMeta(html, 'og:site_name') ?? '',
  position: getMeta(html, 'og:title') ?? '',
  employmentType: toEmploymentType(null, getMeta(html, 'og:title') ?? ''),
  dueDate: null,
});

const SITE_PARSERS: [string, (html: string) => ParsedJob | null][] = [
  ['saramin.co.kr', fromSaramin],
  ['rallit.com', fromRallit],
];

/** 회사명과 포지션을 둘 다 읽어야 결과를 준다. 못 읽으면 null 이다. */
export const parseJob = (hostname: string, html: string): ParsedJob | null => {
  const siteParser = SITE_PARSERS.find(([domain]) => hostname.endsWith(domain))?.[1];
  const job =
    fromJsonLd(html) ??
    siteParser?.(html) ??
    (getSource(hostname) === '자사 홈페이지' && !siteParser ? fromMeta(html) : null);
  return job?.company && job.position ? job : null;
};
