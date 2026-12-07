import { cva } from 'class-variance-authority';
import { CircleAlert, CircleCheck, CircleX, Info } from 'lucide-react';
import type { JobPreview } from '@/features/job-create/types/jobCreate';

const bannerVariants = cva(
  'flex items-start gap-2 rounded-lg p-3 typo-caption-regular [&>svg]:size-4.5 [&>svg]:shrink-0',
  {
    variants: {
      type: {
        Success: 'bg-status-success-bg-subtle text-status-success-text',
        Warning: 'bg-status-warning-bg-subtle text-status-warning-text',
        Danger: 'bg-status-danger-bg-subtle text-status-danger-text',
        Info: 'bg-status-info-bg-subtle text-status-info-text',
      },
    },
  },
);

interface JobPreviewBannerProps {
  preview: JobPreview;
}

// 공고 링크를 불러온 결과(성공·상시 채용·실패·중복)를 알려 준다.
export const JobPreviewBanner = ({ preview }: JobPreviewBannerProps) => {
  if (preview.result === 'duplicate') {
    return (
      <div className={bannerVariants({ type: 'Danger' })}>
        <CircleX aria-hidden='true' />
        <p className='flex-1'>이미 추가된 공고예요.</p>
      </div>
    );
  }

  if (preview.result === 'failed') {
    return (
      <div className={bannerVariants({ type: 'Warning' })}>
        <CircleAlert aria-hidden='true' />
        <p className='flex-1'>
          이 링크에서는 공고 정보를 자동으로 가져오지 못했어요. 아래 항목을 직접 입력해주세요.
        </p>
      </div>
    );
  }

  if (preview.job.dueDate === null) {
    return (
      <div className={bannerVariants({ type: 'Info' })}>
        <Info aria-hidden='true' />
        <p className='flex-1'>
          마감일 정보가 없는 상시 채용 공고로 확인되어 ‘마감일 없음’을 체크했어요.
        </p>
      </div>
    );
  }

  return (
    <div className={bannerVariants({ type: 'Success' })}>
      <CircleCheck aria-hidden='true' />
      <p className='flex-1'>
        {preview.job.source} 공고에서 회사명·포지션·마감일을 가져왔어요. 내용이 다르면 직접 수정할
        수 있어요.
      </p>
    </div>
  );
};
