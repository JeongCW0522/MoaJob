import { Link as LinkIcon } from 'lucide-react';
import { DetailCard } from '@/features/job-detail/components/DetailCard';
import type { JobDetail } from '@/features/job-detail/types/jobDetail';
import { DatePicker } from '@/shared/components/DatePicker/DatePicker';
import { Input } from '@/shared/components/Input/Input';
import { Select } from '@/shared/components/Select/Select';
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
  onChange: (patch: Partial<JobDetail>) => void;
}

// Figma 공고 상세 > InfoCard. 값을 바꾸면 바로 반영한다.
export const JobInfoCard = ({ job, onChange }: JobInfoCardProps) => {
  return (
    <DetailCard
      title='기본 정보'
      description='공고 추가 시 입력한 정보예요. 클릭해서 바로 수정할 수 있어요.'
    >
      <Input
        label='공고 링크'
        icon={<LinkIcon />}
        value={job.url}
        onChange={(event) => onChange({ url: event.target.value })}
      />
      <div className='grid grid-cols-2 gap-4'>
        <Input
          label='회사명'
          value={job.company}
          onChange={(event) => onChange({ company: event.target.value })}
        />
        <Input
          label='포지션'
          value={job.position}
          onChange={(event) => onChange({ position: event.target.value })}
        />
      </div>
      <div className='grid grid-cols-5 gap-4'>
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
          onChange={(date) => onChange({ dueDate: getValue(date) })}
          placeholder='상시 채용'
        />
        <DatePicker
          label='지원 일자'
          value={getDate(job.appliedDate)}
          onChange={(date) => onChange({ appliedDate: getValue(date) })}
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
