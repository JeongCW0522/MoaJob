import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('글자 크기 토큰과 글자 색 토큰을 둘 다 남긴다', () => {
    expect(cn('text-small text-neutral-subtle')).toBe('text-small text-neutral-subtle');
  });

  it('같은 종류 클래스는 뒤의 것으로 덮어쓴다', () => {
    expect(cn('text-small', 'text-caption')).toBe('text-caption');
    expect(cn('text-neutral-subtle', 'text-neutral-default')).toBe('text-neutral-default');
  });
});
