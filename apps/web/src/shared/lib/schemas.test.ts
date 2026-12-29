import { describe, expect, it } from 'vitest';
import { jobUrlSchema } from './schemas';

describe('jobUrlSchema', () => {
  it('https:// 로 시작하는 URL만 통과시킨다', () => {
    expect(jobUrlSchema.safeParse({ url: 'https://www.wanted.co.kr/wd/12345' }).success).toBe(true);
    expect(jobUrlSchema.safeParse({ url: 'http://www.wanted.co.kr/wd/12345' }).success).toBe(false);
    expect(jobUrlSchema.safeParse({ url: 'wanted.co.kr/wd' }).success).toBe(false);
    expect(jobUrlSchema.safeParse({ url: '' }).success).toBe(false);
  });

  it('실패하면 시안의 에러 문구를 돌려준다', () => {
    const result = jobUrlSchema.safeParse({ url: 'wanted.co.kr/wd' });

    expect(result.error?.issues[0].message).toBe(
      '올바른 URL 형식이 아니에요. https://로 시작하는지 확인해주세요.',
    );
  });
});
