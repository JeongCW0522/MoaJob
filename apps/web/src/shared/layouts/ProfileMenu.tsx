import { useLogout } from '@/shared/hooks/useLogout';

interface ProfileMenuProps {
  id: string;
  name?: string;
  email?: string;
}

// Figma Composite > ProfileMenu. 헤더가 화면 위에 고정돼 있어서 프로필 버튼 바로 아래에 fixed 로 둔다.
export const ProfileMenu = ({ id, name, email }: ProfileMenuProps) => {
  const { mutate: logout, isPending } = useLogout();

  return (
    <div
      id={id}
      popover='auto'
      className='fixed inset-auto top-15 right-5 m-0 w-55 flex-col gap-1 rounded-xl border border-subtle bg-surface-card p-2 shadow-lg open:flex md:right-10'
    >
      {name && (
        <>
          <div className='flex flex-col gap-0.5 px-3 pt-2 pb-2.5'>
            <span className='typo-body-medium text-neutral-default'>{name}</span>
            <span className='typo-caption-regular text-neutral-subtle'>{email}</span>
          </div>
          <div className='border-t border-subtle' />
        </>
      )}
      <button
        type='button'
        disabled={isPending}
        onClick={() => logout()}
        className='transition flex h-10 items-center rounded-lg px-3 typo-caption-regular text-neutral-default hover:bg-status-danger-bg hover:text-danger-default'
      >
        로그아웃
      </button>
    </div>
  );
};
