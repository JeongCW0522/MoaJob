import { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { ProfileMenu } from '@/shared/layouts/ProfileMenu';

interface ProfileButtonProps {
  name: string;
  email: string;
}

// Figma Components > ProfileButton. 메뉴는 popover 로 열어 바깥 클릭·Esc 닫기를 브라우저에 맡긴다.
export const ProfileButton = ({ name, email }: ProfileButtonProps) => {
  const menuId = useId();

  return (
    <div className='group'>
      <button
        type='button'
        popoverTarget={menuId}
        className='flex items-center gap-2 rounded-lg py-1 pr-2.5 pl-1 outline-none transition hover:bg-action-ghost-hover group-has-[:popover-open]:rounded-xl group-has-[:popover-open]:bg-action-ghost-selected'
      >
        <span className='flex size-8 items-center justify-center rounded-full bg-primary-200 text-small leading-normal font-bold text-primary-700'>
          {name.charAt(0)}
        </span>
        <span className='typo-caption-medium text-neutral-default'>{name}</span>
        <ChevronDown
          aria-hidden='true'
          className='size-4 text-neutral-subtle group-has-[:popover-open]:rotate-180'
        />
      </button>
      <ProfileMenu id={menuId} name={name} email={email} />
    </div>
  );
};
