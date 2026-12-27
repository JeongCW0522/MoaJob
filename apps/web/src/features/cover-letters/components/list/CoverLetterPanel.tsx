'use client';

import { useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { CoverLetterActions } from '@/features/cover-letters/components/list/CoverLetterActions';
import { CoverLetterEditor } from '@/features/cover-letters/components/list/CoverLetterEditor';
import { CoverLetterItem } from '@/features/cover-letters/components/list/CoverLetterItem';
import { CoverLetterListSkeleton } from '@/features/cover-letters/components/list/CoverLetterListSkeleton';
import { useCoverLetterMutations } from '@/features/cover-letters/hooks/useCoverLetterMutations';
import { useCoverLetters } from '@/features/cover-letters/hooks/useCoverLetters';
import type {
  CoverLetter,
  CoverLetterDraft,
  CoverLetterJob,
  EditingCoverLetterId,
} from '@/features/cover-letters/types/coverLetters';
import { Badge } from '@/shared/components/Badge/Badge';
import { Button } from '@/shared/components/Button/Button';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { ConfirmModal } from '@/shared/components/Modal/ConfirmModal';
import { SortableList } from '@/shared/components/SortableList/SortableList';
import { useDropOrder } from '@/shared/hooks/useDropOrder';
import { getDdayBadge } from '@/shared/utils/dday';

const NO_COVER_LETTERS: CoverLetter[] = [];

interface CoverLetterPanelProps {
  job: CoverLetterJob;
  editingId: EditingCoverLetterId;
  onEditingIdChange: (id: EditingCoverLetterId) => void;
  // 다른 문항을 쓰는 중이면 먼저 확인을 받는다.
  onEdit: (id: number) => void;
}

// Figma 자기소개서 > CoverLetterPanel. 공고를 바꾸면 펼친 문항이 처음 상태로 돌아간다.
export const CoverLetterPanel = ({
  job,
  editingId,
  onEditingIdChange,
  onEdit,
}: CoverLetterPanelProps) => {
  const { data, error } = useCoverLetters(job.jobId);
  const { items: coverLetters, updateItems } = useDropOrder(data ?? NO_COVER_LETTERS);
  const { saveCoverLetter, removeCoverLetter, updateOrder } = useCoverLetterMutations(job.jobId);
  // 직접 여닫은 문항만 기억한다. 나머지는 첫 문항과 답변이 없는 문항을 펼쳐 둔다.
  const [toggled, setToggled] = useState<Record<number, boolean>>({});
  const [deleteTarget, setDeleteTarget] = useState<CoverLetter>();

  // 처음부터 못 받았을 때만 app/error.tsx 로 넘긴다. 다시 불러오기만 실패하면 작성 중인 글을 둔다.
  if (!data && error) throw error;

  const ddayBadge = getDdayBadge(job.dday);
  const firstId = data?.[0]?.id;

  const getIsExpanded = ({ id, answer }: CoverLetter) =>
    toggled[id] ?? (id === firstId || !answer.trim());
  const updateExpanded = (id: number, isExpanded: boolean) =>
    setToggled((prev) => ({ ...prev, [id]: isExpanded }));

  // 저장에 실패하면 쓰던 내용을 잃지 않게 성공한 뒤에만 작성 칸을 닫는다.
  const handleSave = (id: number | undefined, draft: CoverLetterDraft) =>
    saveCoverLetter.mutate(
      { ...draft, id },
      {
        onSuccess: ({ data: saved }) => {
          updateExpanded(saved.id, true);
          onEditingIdChange(null);
        },
      },
    );

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    removeCoverLetter.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(undefined) });
  };

  const handleReorder = (activeId: number, overId: number) => {
    const next = arrayMove(
      coverLetters,
      coverLetters.findIndex(({ id }) => id === activeId),
      coverLetters.findIndex(({ id }) => id === overId),
    );
    // 첫 문항이 바뀌어도 펼친 상태가 달라지지 않게 지금 상태를 남긴다.
    setToggled(Object.fromEntries(coverLetters.map((item) => [item.id, getIsExpanded(item)])));
    updateItems(next);
    updateOrder.mutate(next);
  };

  const actions = (
    <CoverLetterActions
      coverLetters={coverLetters}
      canAdd={!!data && editingId === null}
      onAdd={() => onEditingIdChange('new')}
    />
  );

  return (
    <div className='flex min-w-0 flex-1 flex-col gap-3'>
      <div className='flex gap-2 *:flex-1 lg:hidden'>{actions}</div>
      <section className='flex flex-col gap-4 rounded-[16px] bg-surface-card px-7 pt-6 pb-7 shadow-sm max-lg:p-4'>
        <div className='flex items-center gap-3'>
          <div className='flex min-w-0 flex-1 items-center gap-2 whitespace-nowrap'>
            <h1 className='truncate typo-title-bold text-neutral-default'>
              {job.company}
              <span className='max-lg:hidden'> · {job.position}</span>
            </h1>
            <p className='typo-body-regular text-neutral-subtle'>
              {data ? coverLetters.length : job.questionCount}문항
            </p>
            <Badge color={ddayBadge.color}>{ddayBadge.label}</Badge>
          </div>
          <div className='flex gap-3 max-lg:hidden'>{actions}</div>
        </div>

        {!data ? (
          <CoverLetterListSkeleton />
        ) : coverLetters.length === 0 && editingId !== 'new' ? (
          <div className='flex justify-center py-15 max-lg:py-6'>
            <EmptyState
              title='아직 작성한 문항이 없어요'
              description={'지원서에 있는 문항을 추가하고\n기업별로 답변을 정리해보세요'}
              action={
                <Button size='m' onClick={() => onEditingIdChange('new')}>
                  문항 추가하기
                </Button>
              }
            />
          </div>
        ) : (
          <SortableList
            itemLabel='문항을'
            ids={coverLetters.filter(({ id }) => id !== editingId).map(({ id }) => id)}
            onReorder={handleReorder}
            className='flex flex-col gap-3'
          >
            {coverLetters.map((coverLetter, index) =>
              editingId === coverLetter.id ? (
                <CoverLetterEditor
                  key={coverLetter.id}
                  number={index + 1}
                  initialDraft={coverLetter}
                  isSaving={saveCoverLetter.isPending}
                  onCancel={() => onEditingIdChange(null)}
                  onSave={(draft) => handleSave(coverLetter.id, draft)}
                />
              ) : (
                <CoverLetterItem
                  key={coverLetter.id}
                  coverLetter={coverLetter}
                  number={index + 1}
                  isExpanded={getIsExpanded(coverLetter)}
                  onToggle={() => updateExpanded(coverLetter.id, !getIsExpanded(coverLetter))}
                  onEdit={() => onEdit(coverLetter.id)}
                  onDelete={() => setDeleteTarget(coverLetter)}
                />
              ),
            )}
            {editingId === 'new' && (
              <CoverLetterEditor
                number={coverLetters.length + 1}
                isSaving={saveCoverLetter.isPending}
                onCancel={() => onEditingIdChange(null)}
                onSave={(draft) => handleSave(undefined, draft)}
              />
            )}
          </SortableList>
        )}
        {coverLetters.length > 0 && editingId === null && (
          // Figma Components > AddNextButton. 위로 올라가지 않고 다음 문항을 추가한다.
          <Button
            variant='Outline'
            icon={<Plus aria-hidden='true' />}
            aria-label='문항 추가'
            onClick={() => onEditingIdChange('new')}
            className='size-11 self-center rounded-full'
          />
        )}
      </section>

      <ConfirmModal
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(undefined)}
        type='Danger'
        title='문항을 삭제할까요?'
        description='삭제한 문항과 답변은 복구할 수 없어요.'
        confirmLabel='삭제'
        isPending={removeCoverLetter.isPending}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
};
