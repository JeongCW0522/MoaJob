import { FileCheck } from 'lucide-react';
import { DetailCard } from '@/features/job-detail/components/DetailCard';
import { useAutoSaveField } from '@/features/job-detail/hooks/useAutoSaveField';
import { Textarea } from '@/shared/components/Textarea/Textarea';

interface RetroCardProps {
  isOpen: boolean;
  value: string;
  onSave: (value: string) => void;
}

// Figma 공고 상세 > RetroCard. 최종 결과가 나오기 전에는 잠겨 있다.
export const RetroCard = ({ isOpen, value, onSave }: RetroCardProps) => {
  const field = useAutoSaveField({ value, onSave });

  return (
    <DetailCard
      title='회고'
      description='지원 과정에서 배운 점과 다음 지원에 반영할 점을 기록해보세요.'
    >
      {isOpen ? (
        <Textarea aria-label='회고' {...field} maxLength={1000} placeholder='회고를 입력해주세요' />
      ) : (
        <div className='flex items-center gap-3 rounded-xl border border-dashed border-neutral-400 bg-neutral-100 px-5 py-6 max-lg:p-4'>
          <FileCheck aria-hidden='true' className='size-5.5 shrink-0 text-neutral-subtle' />
          <div className='flex flex-col gap-0.5'>
            <p className='typo-body-medium text-neutral-700'>
              최종 결과가 나오면 회고를 작성할 수 있어요
            </p>
            <p className='typo-caption-regular text-neutral-subtle'>
              전형 결과에서 합격 또는 불합격을 선택하면 이 영역이 열려요.
            </p>
          </div>
        </div>
      )}
    </DetailCard>
  );
};
