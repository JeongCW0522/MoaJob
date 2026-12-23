import type { ConfigService } from '@nestjs/config';
import { JobPreviewService } from '@/job-preview/services/job-preview.service.js';
import type { PrismaService } from '@/prisma/prisma.service.js';

vi.mock('node:dns/promises', () => ({
  lookup: vi.fn().mockResolvedValue([{ address: '121.189.48.20', family: 4 }]),
}));

const JOBKOREA_URL = 'https://www.jobkorea.co.kr/Recruit/GI_Read/50217130?Oem_Code=C1&sc=9';
const HTML = `<script type="application/ld+json">${JSON.stringify({
  '@type': 'JobPosting',
  title: '개발자',
  hiringOrganization: { name: '회사' },
})}</script>`;

const createService = (env: Record<string, string>) =>
  new JobPreviewService(
    { job: { findUnique: vi.fn().mockResolvedValue(null) } } as unknown as PrismaService,
    { get: (key: string) => env[key], getOrThrow: (key: string) => env[key] } as ConfigService,
  );

const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockReset().mockImplementation(async () => new Response(HTML));
});

afterEach(() => vi.unstubAllGlobals());

describe('JobPreviewService', () => {
  const env = { RELAY_KEY: 'key', WEB_URL: 'https://web.test' };

  it('잡코리아 공고는 키와 공고 번호를 보내 웹을 거쳐 읽는다', async () => {
    await expect(createService(env).preview(1, JOBKOREA_URL)).resolves.toMatchObject({
      result: 'success',
      job: { company: '회사', source: '잡코리아' },
    });
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      'https://web.test/relay/jobkorea?id=50217130',
      expect.objectContaining({ headers: { 'x-relay-key': 'key' } }),
    );
  });

  it.each([
    ['다른 사이트', env, 'https://linkareer.com/activity/355769'],
    ['도메인만 비슷한 사이트', env, 'https://evil-jobkorea.co.kr/Recruit/GI_Read/1'],
    ['RELAY_KEY 가 없을 때', { WEB_URL: 'https://web.test' }, JOBKOREA_URL],
  ])('%s: 직접 읽고 키를 보내지 않는다', async (_, config, url) => {
    await createService(config).preview(1, url);
    const [target, init] = fetchMock.mock.calls[0];
    expect(String(target)).toBe(url);
    expect(init.headers).not.toHaveProperty('x-relay-key');
  });

  it('웹을 거쳐서도 못 읽으면 failed 다', async () => {
    fetchMock.mockResolvedValue(new Response('TimeoutError', { status: 502 }));
    await expect(createService(env).preview(1, JOBKOREA_URL)).resolves.toEqual({
      result: 'failed',
      source: '잡코리아',
    });
  });
});
