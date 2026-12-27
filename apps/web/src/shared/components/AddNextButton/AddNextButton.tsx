import { Plus } from 'lucide-react';
import { Button } from '@/shared/components/Button/Button';

interface AddNextButtonProps {
  label: string;
  onClick: () => void;
}

// Figma Components > AddNextButton. 목록 아래 가운데에 두어 위로 올라가지 않고 다음 항목을 추가한다.
export const AddNextButton = ({ label, onClick }: AddNextButtonProps) => {
  return (
    <Button
      variant='Secondary'
      icon={<Plus aria-hidden='true' />}
      aria-label={label}
      onClick={onClick}
      className='size-11 self-center rounded-full'
    />
  );
};
