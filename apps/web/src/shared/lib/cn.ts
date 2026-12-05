import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// 글자 크기 토큰(text-body 등)을 색상으로 오인해 text-neutral-* 와 합칠 때 지워 버리지 않도록 알려 준다.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['headline', 'title', 'subtitle', 'body', 'caption', 'small'] }],
    },
  },
});

export const cn = (...inputs: ClassValue[]) => {
  return twMerge(clsx(inputs));
};
