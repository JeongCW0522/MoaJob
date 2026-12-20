import { Plus } from 'lucide-react';

interface MobileAddButtonProps {
  onClick: () => void;
}

// Figma Components > MobileAddButton. 모바일 대시보드에서 스크롤과 상관없이 탭 바 16px 위에 고정한다.
export const MobileAddButton = ({ onClick }: MobileAddButtonProps) => {
  return (
    <button
      type='button'
      aria-label='공고 추가'
      // Toaster 가 이 표시를 보고 버튼 위로 올라온다.
      data-mobile-add-button
      onClick={onClick}
      className='fixed right-4 bottom-20 z-10 flex size-14 items-center justify-center rounded-full bg-action-primary-default text-on-primary-default shadow-md outline-none transition-colors hover:bg-action-primary-hover focus-visible:shadow-focus-ring lg:hidden [&_svg]:size-6'
    >
      <Plus aria-hidden='true' />
    </button>
  );
};
