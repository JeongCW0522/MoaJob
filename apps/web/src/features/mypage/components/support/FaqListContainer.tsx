'use client';

import { useLayoutEffect, useState } from 'react';
import { FaqItem } from '@/features/mypage/components/support/FaqItem';
import { FAQS } from '@/features/mypage/constants/faqs';

export const FaqListContainer = () => {
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);

  // Next.js 가 나간 페이지의 상태를 남겨 두므로, 다시 왔을 때 닫혀 있도록 숨겨질 때 닫는다.
  useLayoutEffect(() => () => setOpenQuestion(null), []);

  return FAQS.map((faq) => {
    const isOpen = faq.question === openQuestion;
    return (
      <FaqItem
        key={faq.question}
        {...faq}
        isOpen={isOpen}
        onToggle={() => setOpenQuestion(isOpen ? null : faq.question)}
      />
    );
  });
};
