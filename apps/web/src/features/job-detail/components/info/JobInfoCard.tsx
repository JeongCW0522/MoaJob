import { Link as LinkIcon } from 'lucide-react';
import { DetailCard } from '@/features/job-detail/components/DetailCard';
import { useAutoSaveField } from '@/features/job-detail/hooks/useAutoSaveField';
import type { JobDetail, JobInfo } from '@/features/job-detail/types/jobDetail';
import { DatePicker } from '@/shared/components/DatePicker/DatePicker';
import { Input } from '@/shared/components/Input/Input';
import { Select } from '@/shared/components/Select/Select';
import { createToast } from '@/shared/components/Toast/toastStore';
import {
  EMPLOYMENT_TYPE_OPTIONS,
  JOB_CLOSED_OPTIONS,
  JOB_SOURCE_OPTIONS,
} from '@/shared/constants/jobOptions';
import { getDateFromString, getDateString } from '@/shared/utils/date';

const getDate = (value: string | null) => (value ? getDateFromString(value) : undefined);
const getValue = (date?: Date) => (date ? getDateString(date) : null);

interface JobInfoCardProps {
  job: JobDetail;
  onChange: (patch: Partial<JobInfo>) => void;
}

// Figma 공고 상세 > InfoCard. 값을 바꾸면 바로 저장한다. 공고 링크는 중복 확인에 쓰여 바꿀 수 없다.
export const JobInfoCard = ({ job, onChange }: JobInfoCardProps) => {
  const company = useAutoSaveField({
    value: job.company,
    isRequired: true,
    onSave: (company) => onChange({ company }),
  });
  const position = useAutoSaveField({
    value: job.position,
    isRequired: true,
    onSave: (position) => onChange({ position }),
  });

  // 저장하지 않으면 DatePicker 는 이전에 고른 날짜를 그대로 보여 준다.
  const handleAppliedDateChange = (date?: Date) => {
    const appliedDate = getValue(date);
    if (appliedDate && job.dueDate && appliedDate > job.dueDate) {
      createToast({ type: 'Error', message: '지원 일자는 마감일보다 늦을 수 없어요' });
      return;
    }
    onChange({ appliedDate });
  };

  const handleDueDateChange = (date?: Date) => {
    const dueDate = getValue(date);
    if (dueDate && job.appliedDate && dueDate < job.appliedDate) {
      createToast({ type: 'Error', message: '마감일은 지원 일자보다 빠를 수 없어요' });
      return;
    }
    onChange({ dueDate });
  };

  return (
    <DetailCard
      title='기본 정보'
      description='공고 추가 시 입력한 정보예요. 클릭해서 바로 수정할 수 있어요.'
    >
      <Input label='공고 링크' icon={<LinkIcon />} value={job.url} readOnly />
      <div className='grid grid-cols-2 gap-4 max-lg:grid-cols-1'>
        <Input label='회사명' {...company} />
        <Input label='포지션' {...position} />
      </div>
      <div className='grid grid-cols-5 gap-4 max-lg:grid-cols-2 max-lg:gap-x-3 max-lg:*:nth-[n+3]:col-span-2'>
        <Select
          label='공고 출처'
          options={JOB_SOURCE_OPTIONS}
          value={job.source}
          onValueChange={(source) => onChange({ source })}
        />
        <Select
          label='고용 형태'
          options={EMPLOYMENT_TYPE_OPTIONS}
          value={job.employmentType}
          onValueChange={(employmentType) => onChange({ employmentType })}
        />
        <DatePicker
          label='마감일'
          value={getDate(job.dueDate)}
          onChange={handleDueDateChange}
          placeholder='상시 채용'
        />
        <DatePicker
          label='지원 일자'
          value={getDate(job.appliedDate)}
          onChange={handleAppliedDateChange}
          placeholder='날짜를 선택해주세요'
        />
        <Select
          label='마감 여부'
          options={JOB_CLOSED_OPTIONS}
          value={job.isClosed ? 'closed' : 'open'}
          onValueChange={(value) => onChange({ isClosed: value === 'closed' })}
        />
      </div>
    </DetailCard>
  );
};
