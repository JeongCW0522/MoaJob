import type { ReactNode } from 'react';
import { Switch } from '@/shared/components/Toggle/Switch';

interface SettingRowProps {
  icon: ReactNode;
  title: string;
  description: string;
  /** 아직 불러오지 못했으면 undefined */
  checked: boolean | undefined;
  disabled: boolean;
  onCheckedChange: (checked: boolean) => void;
}

// Figma NotificationSettings > SettingRow
export const SettingRow = ({
  icon,
  title,
  description,
  checked,
  disabled,
  onCheckedChange,
}: SettingRowProps) => {
  return (
    <div className='flex items-center gap-3'>
      <span className='flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-500 [&_svg]:size-5'>
        {icon}
      </span>
      <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
        <span className='text-caption leading-normal font-bold text-neutral-default'>{title}</span>
        <span className='typo-small-regular text-neutral-subtle'>{description}</span>
      </span>
      {checked === undefined ? (
        // 시안에 로딩 화면이 없어 계정 카드 스켈레톤과 같은 회색으로 자리를 채운다.
        <span className='h-6 w-11 shrink-0 rounded-full bg-neutral-200' />
      ) : (
        <Switch
          aria-label={title}
          checked={checked}
          disabled={disabled}
          onCheckedChange={onCheckedChange}
        />
      )}
    </div>
  );
};
