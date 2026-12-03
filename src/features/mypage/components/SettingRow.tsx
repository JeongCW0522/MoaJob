import type { ReactNode } from 'react';
import { Switch } from '@/shared/components/Toggle/Switch';

interface SettingRowProps {
  icon: ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

// Figma NotificationSettings > SettingRow
export const SettingRow = ({
  icon,
  title,
  description,
  checked,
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
      <Switch aria-label={title} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
};
