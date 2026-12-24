import { fetchPage } from '@/job-preview/utils/fetch-page.js';
import { getSource, parseJob } from '@/job-preview/utils/parse-job.js';

const ldJson = (data: object) =>
  `<script type="application/ld+json">${JSON.stringify(data)}</script>`;

describe('parseJob', () => {
  it('잡코리아: JSON-LD 의 FULL_TIME 과 시간대 없는 마감 시각을 읽는다', () => {
    const html = ldJson({
      '@type': 'JobPosting',
      title: 'Front-End 개발자 채용(신입)',
      employmentType: 'FULL_TIME',
      validThrough: '2026-12-15T23:59',
      hiringOrganization: { name: '㈜브이씨' },
    });
    expect(parseJob('www.jobkorea.co.kr', html)).toEqual({
      company: '㈜브이씨',
      position: 'Front-End 개발자 채용(신입)',
      employmentType: '정규직',
      dueDate: '2026-12-15',
    });
  });

  it('원티드: 마감일이 없으면 상시 채용(null)이다', () => {
    const html = `<script id="x"></script>${ldJson({
      '@type': 'JobPosting',
      title: '프론트엔드 개발자',
      employmentType: '계약직',
      hiringOrganization: { name: '전우APS' },
    })}`;
    expect(parseJob('www.wanted.co.kr', html)).toMatchObject({
      employmentType: '계약직',
      dueDate: null,
    });
  });

  it('링커리어: UTC 마감 시각을 한국 날짜로 바꾸고 전환형 인턴을 고른다', () => {
    const html = ldJson({
      '@type': 'JobPosting',
      title: '[캐시워크] 프론트엔드개발 채용전환형 인턴',
      employmentType: ['INTERN'],
      validThrough: '2027-02-10T15:00:00.000Z',
      hiringOrganization: { name: '넛지헬스케어' },
    });
    expect(parseJob('linkareer.com', html)).toMatchObject({
      employmentType: '전환형 인턴',
      dueDate: '2027-02-11',
    });
  });

  it.each([
    ['웹 풀스택 개발자 (신입) - 유급 스프린트 후 정규직 합류', ['INTERN'], '정규직'],
    ['백엔드 개발자 (경력 3년 이상)', undefined, '정규직'],
    ['프론트엔드 신입 6개월 인턴', ['INTERN'], '6개월 인턴'],
    ['프론트엔드 인턴 (신입)', ['INTERN'], null],
    ['경력 개발자', 'CONTRACTOR', '계약직'],
    ['비정규직 사무 보조', undefined, null],
    ['신입 사무 보조', 'PART_TIME', null],
    ['프론트엔드 개발자', undefined, null],
  ])('포지션으로 고용 형태를 정한다: %s (%s) → %s', (title, employmentType, expected) => {
    const html = ldJson({
      '@type': 'JobPosting',
      title,
      employmentType,
      hiringOrganization: { name: '회사' },
    });
    expect(parseJob('linkareer.com', html)?.employmentType).toBe(expected);
  });

  it('사람인: og:title 과 og:description 에서 읽는다', () => {
    const html = `
      <meta property="og:title" content="[(주)미니게이트] [미니게이트] 프론트엔드 개발자 모집(D-27) - 사람인" >
      <meta property="og:description" content="(주)미니게이트, 경력:경력 7~15년, 마감일:2027-01-10" >`;
    expect(parseJob('www.saramin.co.kr', html)).toEqual({
      company: '(주)미니게이트',
      position: '[미니게이트] 프론트엔드 개발자 모집',
      employmentType: null,
      dueDate: '2027-01-10',
    });
  });

  it('랠릿: Next.js 페이지 데이터에서 읽고 9999-12-31 은 상시 채용이다', () => {
    const data = {
      props: {
        pageProps: {
          position: {
            title: '프론트엔드 개발자',
            companyName: '인프랩 (인프런)',
            endedAt: '9999-12-31',
          },
        },
      },
    };
    const html = `<script id="__NEXT_DATA__" type="application/json">${JSON.stringify(data)}</script>`;
    expect(parseJob('www.rallit.com', html)).toEqual({
      company: '인프랩 (인프런)',
      position: '프론트엔드 개발자',
      employmentType: null,
      dueDate: null,
    });
  });

  it('회사 홈페이지: 메타 태그에서 읽고 HTML 엔티티를 푼다', () => {
    const html = `<meta property="og:site_name" content="당근"><meta property="og:title" content="Frontend &amp; Web Engineer">`;
    expect(parseJob('team.daangn.com', html)).toMatchObject({
      company: '당근',
      position: 'Frontend & Web Engineer',
    });
  });

  it.each([
    ['[Doers] AX 인턴 (6개월 인턴)', '6개월 인턴'],
    ['프론트엔드 채용전환형 인턴', '전환형 인턴'],
    ['Frontend Intern (3개월)', '3개월 인턴'],
    ['프론트엔드 인턴', null],
    ['International Sales (6개월)', null],
  ])('회사 홈페이지: 제목만으로 인턴 유형을 정한다: %s → %s', (title, expected) => {
    const html = `<meta content="Doers Corp." property="og:site_name"/><meta content="${title}" property="og:title"/>`;
    expect(parseJob('doers.career.greetinghr.com', html)?.employmentType).toBe(expected);
  });

  it('회사명이나 포지션을 못 읽으면 null 이다', () => {
    expect(parseJob('www.saramin.co.kr', '<meta property="og:title" content="사람인">')).toBeNull();
    expect(parseJob('www.wanted.co.kr', '<meta property="og:title" content="원티드">')).toBeNull();
  });
});

describe('getSource', () => {
  it('도메인으로 출처를 정한다', () => {
    expect(getSource('www.wanted.co.kr')).toBe('원티드');
    expect(getSource('www.rallit.com')).toBe('자사 홈페이지');
  });
});

describe('fetchPage', () => {
  it('서버 안쪽 주소는 부르지 않는다', async () => {
    await expect(fetchPage('http://127.0.0.1:8000/me')).resolves.toBeNull();
    await expect(fetchPage('http://169.254.169.254/latest/meta-data/')).resolves.toBeNull();
    await expect(fetchPage('http://[::1]/')).resolves.toBeNull();
    await expect(fetchPage('http://localhost/')).resolves.toBeNull();
  });
});
