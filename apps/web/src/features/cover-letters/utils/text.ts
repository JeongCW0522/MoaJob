import type { CoverLetter } from '@/features/cover-letters/types/coverLetters';
import { createToast } from '@/shared/components/Toast/toastStore';

/** 줄바꿈도 한 글자로 센다. 이모지가 두 글자로 세지지 않게 배열로 바꿔 센다. */
export const getCharacterCount = (text: string) => {
  const total = [...text].length;
  const withoutSpaces = [...text.replace(/\s/g, '')].length;

  return `공백 포함 ${total.toLocaleString('ko-KR')}자 / 제외 ${withoutSpaces.toLocaleString('ko-KR')}자`;
};

/** 답변을 쓴 문항만 이어 붙인다. 번호는 화면에 보이는 번호와 같다. */
export const getAllAnswers = (coverLetters: CoverLetter[]) =>
  coverLetters
    .map(({ question, answer }, index) => answer.trim() && `${index + 1}. ${question}\n${answer}`)
    .filter(Boolean)
    .join('\n\n');

export const copyText = async (text: string, successMessage: string) => {
  try {
    await navigator.clipboard.writeText(text);
    createToast({ type: 'Success', message: successMessage });
  } catch {
    createToast({ type: 'Error', message: '답변을 복사하지 못했어요. 다시 시도해주세요' });
  }
};
