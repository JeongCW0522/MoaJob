import { ChevronDown } from 'lucide-react';

interface ProfileButtonProps {
  name: string;
}

// Figma Components > ProfileButton
// shortcut: 마이페이지/로그아웃 메뉴(Open 상태)는 아직 없다, 로그아웃 기능이 생기면 DropdownMenu 로 붙인다.
export const ProfileButton = ({ name }: ProfileButtonProps) => {
  return (
    <button
      type='button'
      className='flex items-center gap-2 rounded-lg py-1 pr-[10px] pl-1 hover:bg-action-ghost-hover'
    >
      <span className='flex size-8 items-center justify-center rounded-full bg-primary-200 text-small leading-[1.5] font-bold text-primary-700'>
        {name.charAt(0)}
      </span>
      <span className='typo-caption-medium text-neutral-default'>{name}</span>
      <ChevronDown aria-hidden='true' className='size-4 text-neutral-subtle' />
    </button>
  );
};
