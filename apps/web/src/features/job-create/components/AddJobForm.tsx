'use client';

import { useState, type KeyboardEvent, type SubmitEvent } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Link as LinkIcon } from 'lucide-react';
import { JobPreviewBanner } from '@/features/job-create/components/JobPreviewBanner';
import { useCreateJob } from '@/features/job-create/hooks/useCreateJob';
import { useJobPreview } from '@/features/job-create/hooks/useJobPreview';
import type { JobForm, JobPreview } from '@/features/job-create/types/jobCreate';
import { Button } from '@/shared/components/Button/Button';
import { Checkbox } from '@/shared/components/Checkbox/Checkbox';
import { DatePicker } from '@/shared/components/DatePicker/DatePicker';
import { Input } from '@/shared/components/Input/Input';
import { ModalFooter } from '@/shared/components/Modal/ModalFooter';
import { Select } from '@/shared/components/Select/Select';
import { Spinner } from '@/shared/components/Spinner/Spinner';
import { createToast } from '@/shared/components/Toast/toastStore';
import { EMPLOYMENT_TYPE_OPTIONS, JOB_SOURCE_OPTIONS } from '@/shared/constants/jobOptions';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { jobUrlSchema } from '@/shared/lib';
import { getDateFromString, getDateString } from '@/shared/utils/date';
import { getServerMessage } from '@/shared/utils/error';

const EMPTY_FORM: JobForm = {
  company: '',
  position: '',
  source: '',
  employmentType: '',
  isAlwaysOpen: false,
};

const getFormFromPreview = (preview: JobPreview): JobForm => {
  if (preview.result === 'failed') return { ...EMPTY_FORM, source: preview.source };
  if (preview.result === 'duplicate') return EMPTY_FORM;
  const { job } = preview;
  return {
    company: job.company,
    position: job.position,
    source: job.source,
    employmentType: job.employmentType ?? '',
    dueDate: job.dueDate ? getDateFromString(job.dueDate) : undefined,
    isAlwaysOpen: job.dueDate === null,
  };
};

const getFormErrors = (form: JobForm) => ({
  company: form.company.trim() ? undefined : '회사명을 입력해주세요',
  position: form.position.trim() ? undefined : '포지션을 입력해주세요',
  employmentType: form.employmentType ? undefined : '고용 형태를 선택해주세요',
  dueDate:
    form.dueDate || form.isAlwaysOpen
      ? undefined
      : '마감일을 선택하거나 ‘마감일 없음’을 체크해주세요',
});

const getUrlError = (url: string) => jobUrlSchema.safeParse({ url }).error?.issues[0].message;

interface AddJobFormProps {
  onClose: () => void;
}

// 모달이 닫히면 Dialog.Content 와 함께 사라져 입력값이 처음 상태로 돌아간다.
export const AddJobForm = ({ onClose }: AddJobFormProps) => {
  const [url, setUrl] = useState('');
  const [urlError, setUrlError] = useState<string>();
  const [preview, setPreview] = useState<JobPreview>();
  const [form, setForm] = useState(EMPTY_FORM);
  // 지우고 다시 쓰는 도중에는 빈칸 오류를 보여 주지 않는다.
  const isTypingCompany = useDebouncedValue(form.company) !== form.company;
  const isTypingPosition = useDebouncedValue(form.position) !== form.position;
  const [isSubmitted, setIsSubmitted] = useState(false);
  const jobPreview = useJobPreview();
  const createJob = useCreateJob();

  const isFetching = jobPreview.isPending;
  const hasFields = !isFetching && (preview?.result === 'success' || preview?.result === 'failed');
  const errors: Partial<ReturnType<typeof getFormErrors>> = isSubmitted ? getFormErrors(form) : {};

  const updateForm = (patch: Partial<JobForm>) => setForm((prev) => ({ ...prev, ...patch }));

  const handleFetch = () => {
    const error = getUrlError(url);
    setUrlError(error);
    if (error) return;

    jobPreview.mutate(url, {
      onSuccess: ({ data }) => {
        setPreview(data);
        setForm(getFormFromPreview(data));
        setIsSubmitted(false);
      },
      onError: (error) =>
        createToast({
          type: 'Error',
          message: getServerMessage(error, '공고 정보를 불러오지 못했어요. 다시 시도해주세요'),
        }),
    });
  };

  const handleUrlKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    handleFetch();
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextUrlError = getUrlError(url);
    setUrlError(nextUrlError);
    setIsSubmitted(true);
    if (nextUrlError || Object.values(getFormErrors(form)).some(Boolean)) return;

    createJob.mutate(
      {
        url,
        company: form.company.trim(),
        position: form.position.trim(),
        source: form.source,
        employmentType: form.employmentType,
        dueDate: form.isAlwaysOpen || !form.dueDate ? null : getDateString(form.dueDate),
      },
      {
        onSuccess: () => {
          createToast({ type: 'Success', message: '공고를 추가했어요' });
          onClose();
        },
        onError: (error) =>
          createToast({
            type: 'Error',
            message: getServerMessage(
              error,
              '저장에 실패했어요. 네트워크 상태를 확인하고 다시 시도해주세요',
            ),
          }),
      },
    );
  };

  const isInitial = !preview && !isFetching;

  return (
    <form noValidate onSubmit={handleSubmit} className='flex min-h-0 flex-col'>
      <div className='flex min-h-0 flex-col gap-5 overflow-y-auto px-6 pt-5 pb-6 max-lg:px-4'>
        {isInitial && (
          <p className='typo-caption-regular text-neutral-subtle'>
            채용 공고 링크를 붙여넣으면 출처와 마감일을 자동으로 채워드려요.
          </p>
        )}
        <div className='flex items-start gap-2'>
          <Input
            label='공고 링크'
            placeholder='https://'
            icon={<LinkIcon />}
            value={url}
            onChange={(event) => {
              setUrl(event.target.value);
              setUrlError(undefined);
            }}
            onKeyDown={handleUrlKeyDown}
            helper={
              isInitial
                ? '사람인, 잡코리아, 원티드, 링커리어, 기업 채용 페이지 링크를 지원해요'
                : undefined
            }
            error={urlError}
            className='min-w-0 flex-1'
          />
          <Button
            variant='Secondary'
            disabled={!url.trim() || isFetching}
            onClick={handleFetch}
            className='mt-7 h-11'
          >
            {isFetching ? '불러오는 중' : '불러오기'}
          </Button>
        </div>

        {isFetching && (
          <div className='flex flex-col items-center gap-3 rounded-xl bg-neutral-100 py-10'>
            <Spinner />
            <p className='typo-body-medium text-neutral-default'>공고 정보를 불러오는 중이에요</p>
            <p className='typo-caption-regular text-neutral-subtle'>
              최대 10초 정도 걸릴 수 있어요
            </p>
          </div>
        )}

        {!isFetching && preview && <JobPreviewBanner preview={preview} />}

        {hasFields && (
          <>
            <div className='grid grid-cols-2 gap-3 max-lg:grid-cols-1 max-lg:gap-5'>
              <Input
                label='회사명'
                placeholder='예: 토스'
                value={form.company}
                onChange={(event) => updateForm({ company: event.target.value })}
                error={isTypingCompany ? undefined : errors.company}
              />
              <Input
                label='포지션'
                placeholder='예: 프론트엔드 개발자'
                value={form.position}
                onChange={(event) => updateForm({ position: event.target.value })}
                error={isTypingPosition ? undefined : errors.position}
              />
            </div>
            <div className='grid grid-cols-2 gap-3'>
              <Select
                label='공고 출처'
                options={JOB_SOURCE_OPTIONS}
                value={form.source}
                onValueChange={(source) => updateForm({ source })}
              />
              <Select
                label='고용 형태'
                options={EMPLOYMENT_TYPE_OPTIONS}
                value={form.employmentType}
                onValueChange={(employmentType) => updateForm({ employmentType })}
                error={errors.employmentType}
              />
            </div>
            <div className='flex flex-col items-start gap-2.5'>
              <DatePicker
                label='마감일'
                value={form.isAlwaysOpen ? undefined : form.dueDate}
                onChange={(dueDate) => updateForm({ dueDate })}
                placeholder={form.isAlwaysOpen ? '상시 채용 (마감일 없음)' : '날짜를 선택해주세요'}
                disabled={form.isAlwaysOpen}
              />
              <Checkbox
                checked={form.isAlwaysOpen}
                onChange={(event) => updateForm({ isAlwaysOpen: event.target.checked })}
              >
                마감일 없음 (상시 채용)
              </Checkbox>
              {errors.dueDate && (
                <p className='typo-small-regular text-danger-default'>{errors.dueDate}</p>
              )}
            </div>
          </>
        )}
      </div>

      <ModalFooter>
        <Dialog.Close asChild>
          <Button variant='Outline'>취소</Button>
        </Dialog.Close>
        <Button type='submit' disabled={!hasFields || createJob.isPending}>
          추가하기
        </Button>
      </ModalFooter>
    </form>
  );
};
