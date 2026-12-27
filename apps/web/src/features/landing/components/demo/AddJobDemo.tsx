import { Calendar, CircleCheck, Link } from 'lucide-react';
import { Input } from '@/shared/components/Input/Input';

export const AddJobDemo = () => {
  return (
    <div
      inert
      className='scroll-reveal flex w-full flex-col gap-4 rounded-[16px] border border-default bg-surface-card p-5 shadow-lg lg:w-150 lg:gap-5 lg:p-8'
    >
      <Input
        label='공고 링크'
        icon={<Link />}
        defaultValue='https://www.wanted.co.kr/wd/231544'
        readOnly
      />
      <p className='flex items-center gap-2 rounded-lg bg-status-info-bg-subtle px-3.5 py-3 typo-caption-regular text-neutral-default'>
        <CircleCheck aria-hidden='true' className='size-5 shrink-0 text-primary-default' />
        <span>
          공고 정보를 불러왔어요.
          <span className='max-lg:hidden'> 내용을 확인해 주세요.</span>
        </span>
      </p>
      <div className='grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-y-5'>
        <Input label='회사명' defaultValue='모아테크' readOnly />
        <Input label='포지션' defaultValue='Frontend Developer' readOnly />
        <Input label='고용 형태' defaultValue='정규직' readOnly />
        <Input label='마감일' icon={<Calendar />} defaultValue='2026.12.18 (금)' readOnly />
      </div>
    </div>
  );
};
