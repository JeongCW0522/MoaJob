'use client';

import { useState } from 'react';
import { Settings } from 'lucide-react';
import { CoverLettersSkeleton } from '@/features/cover-letters/components/CoverLettersSkeleton';
import { JobPanel } from '@/features/cover-letters/components/job/JobPanel';
import { SelectJobsModal } from '@/features/cover-letters/components/job/SelectJobsModal';
import { CoverLetterPanel } from '@/features/cover-letters/components/list/CoverLetterPanel';
import { useCoverLetterJobs } from '@/features/cover-letters/hooks/useCoverLetterJobs';
import type { EditingCoverLetterId } from '@/features/cover-letters/types/coverLetters';
import { AddJobModal } from '@/features/job-create/components/AddJobModal';
import { Button } from '@/shared/components/Button/Button';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { ConfirmModal } from '@/shared/components/Modal/ConfirmModal';
import { Select } from '@/shared/components/Select/Select';

// 작성 중에 옮겨 가려는 곳. 확인을 받은 뒤에 옮긴다.
type LeaveTarget = { jobId: number; editingId: EditingCoverLetterId };

export const CoverLettersContainer = () => {
  const { data, error } = useCoverLetterJobs();
  const [selectedId, setSelectedId] = useState<number>();
  const [editingId, setEditingId] = useState<EditingCoverLetterId>(null);
  const [leaveTarget, setLeaveTarget] = useState<LeaveTarget>();
  const [isAddJobOpen, setIsAddJobOpen] = useState(false);
  const [isSelectJobsOpen, setIsSelectJobsOpen] = useState(false);

  // 처음부터 못 받았을 때만 app/error.tsx 로 넘긴다. 다시 불러오기만 실패하면 작성 중인 글을 둔다.
  if (!data && error) throw error;
  if (!data) return <CoverLettersSkeleton />;

  const jobs = data.filter(({ isAdded }) => isAdded);
  // 지원한 공고는 항상 목록에 있어서 고르는 모달에 넣지 않는다.
  const selectableJobs = data.filter(({ status }) => status === 'planned' || status === 'closed');

  // 공고가 없으면 undefined 다. React Compiler 가 핸들러 안의 값도 렌더링 중에 읽으므로 핸들러에서도 확인한다.
  const job = jobs.find(({ jobId }) => jobId === selectedId) ?? jobs.at(0);

  const updateTarget = (target: LeaveTarget) => {
    setSelectedId(target.jobId);
    setEditingId(target.editingId);
    setLeaveTarget(undefined);
  };
  const handleLeave = (target: LeaveTarget) =>
    editingId === null ? updateTarget(target) : setLeaveTarget(target);

  const handleJobSelect = (jobId: number) => {
    if (jobId !== job?.jobId) handleLeave({ jobId, editingId: null });
  };

  return (
    <div className='flex items-start gap-5 pb-6 max-lg:flex-col max-lg:items-stretch max-lg:gap-4 lg:pb-16'>
      {job ? (
        <>
          <div className='flex items-center gap-2 lg:hidden'>
            <Select
              aria-label='공고'
              options={jobs.map(({ jobId, company, position }) => ({
                value: String(jobId),
                label: `${company} · ${position}`,
              }))}
              value={String(job.jobId)}
              onValueChange={(value) => handleJobSelect(Number(value))}
              // 면접 질문의 카테고리 줄과 크기를 맞춘다.
              className='min-w-0 flex-1 [&_button]:h-10 [&_button]:rounded-xl [&_button]:text-caption [&_button]:leading-[1.5] [&_button]:font-medium'
            />
            <Button
              variant='Outline'
              icon={<Settings />}
              aria-label='공고 선택'
              onClick={() => setIsSelectJobsOpen(true)}
              className='size-10 bg-surface-card'
            />
          </div>
          <JobPanel
            jobs={jobs}
            activeId={job.jobId}
            onSelect={handleJobSelect}
            onManage={() => setIsSelectJobsOpen(true)}
          />
          <CoverLetterPanel
            key={job.jobId}
            job={job}
            editingId={editingId}
            // 쓰는 중에 앞 순서의 공고가 추가돼도 화면이 바뀌지 않게 지금 공고를 고정한다.
            onEditingIdChange={(id) => updateTarget({ jobId: job.jobId, editingId: id })}
            onEdit={(id) => handleLeave({ jobId: job.jobId, editingId: id })}
          />
        </>
      ) : (
        <section className='flex flex-1 justify-center rounded-[16px] bg-surface-card px-7 py-31 shadow-sm max-lg:px-4 max-lg:py-10'>
          {/* 등록한 공고가 있으면 고르게 하고, 없으면 새로 등록하게 한다. */}
          {data.length > 0 ? (
            <EmptyState
              title='자기소개서를 쓸 공고를 선택해주세요'
              description={'등록한 공고 중에서 골라\n자기소개서를 정리할 수 있어요'}
              action={
                <Button size='m' onClick={() => setIsSelectJobsOpen(true)}>
                  공고 선택하기
                </Button>
              }
            />
          ) : (
            <EmptyState
              title='아직 추가된 공고가 없어요'
              description={'공고를 추가하면 기업별로\n자기소개서를 정리할 수 있어요'}
              action={
                <Button size='m' onClick={() => setIsAddJobOpen(true)}>
                  공고 추가하기
                </Button>
              }
            />
          )}
        </section>
      )}

      <SelectJobsModal
        open={isSelectJobsOpen}
        onOpenChange={setIsSelectJobsOpen}
        jobs={selectableJobs}
        writingJobId={editingId === null ? undefined : job?.jobId}
      />
      <AddJobModal open={isAddJobOpen} onOpenChange={setIsAddJobOpen} />
      <ConfirmModal
        open={!!leaveTarget}
        onOpenChange={(open) => !open && setLeaveTarget(undefined)}
        title='작성 중인 답변이 있어요'
        description='저장하지 않고 나가면 작성한 내용이 사라져요.'
        confirmLabel='나가기'
        onConfirm={() => leaveTarget && updateTarget(leaveTarget)}
      />
    </div>
  );
};
