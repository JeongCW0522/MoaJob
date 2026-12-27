import { describe, expect, it } from 'vitest';
import { getAllAnswers, getCharacterCount } from '@/features/cover-letters/utils/text';

describe('getCharacterCount', () => {
  it.each([
    ['', '공백 포함 0자 / 제외 0자'],
    ['안녕 하세요\n반가워요', '공백 포함 11자 / 제외 9자'],
    ['좋아요👍', '공백 포함 4자 / 제외 4자'],
    ['가 '.repeat(600), '공백 포함 1,200자 / 제외 600자'],
  ])('%j', (text, expected) => {
    expect(getCharacterCount(text)).toBe(expected);
  });
});

describe('getAllAnswers', () => {
  it('답변이 없는 문항은 빼고, 번호는 화면의 번호를 쓴다', () => {
    expect(
      getAllAnswers([
        { id: 1, question: '지원 동기', answer: '첫 줄\n둘째 줄' },
        { id: 2, question: '협업 경험', answer: ' ' },
        { id: 3, question: '포부', answer: '끝' },
      ]),
    ).toBe('1. 지원 동기\n첫 줄\n둘째 줄\n\n3. 포부\n끝');
    expect(getAllAnswers([])).toBe('');
  });
});
