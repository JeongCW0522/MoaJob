'use client';

import { useState, type MouseEvent } from 'react';
import { notFound, useRouter } from 'next/navigation';
import { JobDetailTopRow } from '@/features/job-detail/components/header/JobDetailTopRow';
import { JobHeaderCard } from '@/features/job-detail/components/header/JobHeaderCard';
import { JobInfoCard } from '@/features/job-detail/components/info/JobInfoCard';
import {
  QuestionsCard,
  type EditingQuestionId,
} from '@/features/job-detail/components/questions/QuestionsCard';
import { RetroCard } from '@/features/job-detail/components/retro/RetroCard';
import { StageCard } from '@/features/job-detail/components/stage/StageCard';
import { getIsNotFound, useJobDetail } from '@/features/job-detail/hooks/useJobDetail';
import { getMockJobQuestions } from '@/features/job-detail/mocks/mockJobDetail';
import type { JobDetail } from '@/features/job-detail/types/jobDetail';
import { ConfirmModal } from '@/shared/components/Modal/ConfirmModal';
import { createToast } from '@/shared/components/Toast/toastStore';
import { useDeleteJob } from '@/shared/hooks/useDeleteJob';
import { getIsResultFinal } from '@/features/job-detail/utils/stage';

interface JobDetailContainerProps {
  jobId: number;
}

export const JobDetailContainer = ({ jobId }: JobDetailContainerProps) => {
  const router = useRouter();
  const { data, isPending, error } = useJobDetail(jobId);
  // TODO(mock): 수정 API 가 생기면 변경마다 저장한다. 지금은 화면에서만 바꾼다.
  const [patch, setPatch] = useState<Partial<JobDetail>>({});
  const [editingId, setEditingId] = useState<EditingQuestionId>(null);
  const [isLeaveOpen, setIsLeaveOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const deleteJob = useDeleteJob();

  // TODO(design): 로딩 시안이 정해지면 스켈레톤을 그린다.
  if (isPending) return null;
  if (error) {
    if (getIsNotFound(error)) notFound();
    // 그 밖의 오류는 app/error.tsx 의 '일시적인 오류' 화면이 받는다.
    throw error;
  }

  const job = { ...data, ...patch };
  const updateJob = (next: Partial<JobDetail>) => setPatch((prev) => ({ ...prev, ...next }));

  const handleBack = (event: MouseEvent<HTMLAnchorElement>) => {
    if (editingId === null) return;
    event.preventDefault();
    setIsLeaveOpen(true);
  };

  const handleDeleteConfirm = () =>
    deleteJob.mutate(jobId, {
      onSuccess: () => {
        createToast({ type: 'Success', message: '공고를 삭제했어요' });
        router.push('/');
      },
    });

  return (
    <div className='flex flex-col gap-5 pb-11'>
      <JobDetailTopRow onBack={handleBack} />
      <JobHeaderCard job={job} onDelete={() => setIsDeleteOpen(true)} />
      <JobInfoCard job={job} onChange={updateJob} />
      <StageCard
        stages={job.stages}
        onChange={(stage, result) => updateJob({ stages: { ...job.stages, [stage]: result } })}
      />
      <QuestionsCard
        initialQuestions={getMockJobQuestions(jobId)}
        editingId={editingId}
        onEditingIdChange={setEditingId}
      />
      <RetroCard
        isOpen={getIsResultFinal(job.stages)}
        value={job.retrospect}
        onChange={(retrospect) => updateJob({ retrospect })}
      />

      <ConfirmModal
        open={isLeaveOpen}
        onOpenChange={setIsLeaveOpen}
        title='작성 중인 질문이 있어요'
        description='저장하지 않고 페이지를 나가면 작성한 내용이 사라져요.'
        confirmLabel='나가기'
        onConfirm={() => router.push('/')}
      />
      <ConfirmModal
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        type='Danger'
        title={`[${job.company}] ${job.position} 공고를 삭제할까요?`}
        description='공고에 작성한 면접 질문과 회고도 함께 삭제되며, 복구할 수 없어요.'
        confirmLabel='삭제'
        isPending={deleteJob.isPending}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
};
