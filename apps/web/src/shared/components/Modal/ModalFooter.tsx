import type { ReactNode } from 'react';

interface ModalFooterProps {
  // 버튼 왼쪽에 두는 내용. 모바일에서는 버튼 윗줄로 올라간다.
  left?: ReactNode;
  children: ReactNode;
}

// Figma 모달의 Footer. 모바일 시트에서는 버튼이 l 크기로 가로를 나눠 채운다.
export const ModalFooter = ({ left, children }: ModalFooterProps) => {
  return (
    <div className='flex items-center gap-3 border-t border-subtle px-6 py-4 max-lg:flex-col max-lg:items-stretch max-lg:px-4'>
      {left}
      <div className='ml-auto flex gap-2 max-lg:ml-0 max-lg:*:h-11 max-lg:*:flex-1 max-lg:*:text-body!'>
        {children}
      </div>
    </div>
  );
};
