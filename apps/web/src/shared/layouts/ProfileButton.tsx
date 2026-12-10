import { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { ProfileMenu } from '@/shared/layouts/ProfileMenu';

interface ProfileButtonProps {
  name?: string;
  email?: string;
}

// 이름을 받기 전이나 실패했을 때도 로그아웃은 할 수 있게 버튼은 두고 이름 자리만 회색 막대로 채운다.
// Figma Components > ProfileButton. 메뉴는 popover 로 열어 바깥 클릭·Esc 닫기를 브라우저에 맡긴다.
export const ProfileButton = ({ name, email }: ProfileButtonProps) => {
  const menuId = useId();

  return (
    <div className='group'>
      <button
        type='button'
        popoverTarget={menuId}
        aria-label={name ? undefined : '프로필 메뉴'}
        className='flex items-center gap-2 rounded-lg py-1 pr-2.5 pl-1 outline-none transition hover:bg-action-ghost-hover group-has-[:popover-open]:rounded-xl group-has-[:popover-open]:bg-action-ghost-selected'
      >
        <span className='flex size-8 items-center justify-center rounded-full bg-primary-200 text-small leading-normal font-bold text-primary-700'>
          {name?.charAt(0)}
        </span>
        {name ? (
          <span className='typo-caption-medium text-neutral-default'>{name}</span>
        ) : (
          <span className='h-4 w-10 rounded-sm bg-neutral-200' />
        )}
        <ChevronDown
          aria-hidden='true'
          className='size-4 text-neutral-subtle group-has-[:popover-open]:rotate-180'
        />
      </button>
      <ProfileMenu id={menuId} name={name} email={email} />
    </div>
  );
};
