import { Button } from '@/shared/components/Button/Button';
import { Checkbox } from '@/shared/components/Checkbox/Checkbox';

interface PolicyAgreeRowProps {
  title: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  onView: () => void;
}

export const PolicyAgreeRow = ({
  title,
  checked,
  onCheckedChange,
  onView,
}: PolicyAgreeRowProps) => {
  return (
    <div className='flex items-center justify-between gap-2'>
      <Checkbox checked={checked} onChange={(event) => onCheckedChange(event.target.checked)}>
        (필수) {title} 동의
      </Checkbox>
      <Button variant='Ghost' size='s' aria-label={`${title} 보기`} onClick={onView}>
        보기
      </Button>
    </div>
  );
};
