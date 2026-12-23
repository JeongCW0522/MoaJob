'use client';

import { useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { Download, Plus } from 'lucide-react';
import { DetailCard } from '@/features/job-detail/components/DetailCard';
import { ImportFromBankModal } from '@/features/job-detail/components/bank/ImportFromBankModal';
import { JobQuestionEditor } from '@/features/job-detail/components/questions/JobQuestionEditor';
import { useJobQuestionMutations } from '@/features/job-detail/hooks/useJobQuestionMutations';
import { useJobQuestions } from '@/features/job-detail/hooks/useJobQuestions';
import { SaveToBankModal } from '@/features/job-detail/components/bank/SaveToBankModal';
import { Button } from '@/shared/components/Button/Button';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { FilterTab } from '@/shared/components/FilterTab/FilterTab';
import { ConfirmModal } from '@/shared/components/Modal/ConfirmModal';
import { QuestionItem } from '@/shared/components/QuestionItem/QuestionItem';
import { SortableList } from '@/shared/components/SortableList/SortableList';
import { QUESTION_CATEGORIES } from '@/shared/constants/questionCategories';
import { useDropOrder } from '@/shared/hooks/useDropOrder';
import type { JobQuestion, QuestionCategory } from '@/shared/types/question';

const NO_QUESTIONS: JobQuestion[] = [];

// 'new' 는 목록 맨 위에서 새 질문을 쓰는 중이라는 뜻이다.
export type EditingQuestionId = number | 'new' | null;

const NEW_QUESTION: Omit<JobQuestion, 'id'> = { category: 'tech', question: '', answer: '' };

const getCategoryBadge = (value: QuestionCategory) => {
  const category = QUESTION_CATEGORIES.find((item) => item.value === value);
  return { label: category?.label ?? '', color: category?.color ?? 'Neutral' };
};

interface QuestionsCardProps {
  jobId: number;
  editingId: EditingQuestionId;
  onEditingIdChange: (id: EditingQuestionId) => void;
}

// Figma 공고 상세 > 면접 예상 질문
export const QuestionsCard = ({ jobId, editingId, onEditingIdChange }: QuestionsCardProps) => {
  const { data = NO_QUESTIONS, isPending, isLoadingError } = useJobQuestions(jobId);
  const { items: questions, updateItems } = useDropOrder(data);
  const { saveQuestion, deleteQuestion, updateOrder } = useJobQuestionMutations(jobId);
  const [filter, setFilter] = useState<QuestionCategory>();
  const [expandedIds, setExpandedIds] = useState<number[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<JobQuestion>();
  const [saveTarget, setSaveTarget] = useState<JobQuestion>();
  const [isImportOpen, setIsImportOpen] = useState(false);

  const visibleQuestions = questions.filter((question) => !filter || question.category === filter);
  const filters = [
    { value: undefined, label: '전체', count: questions.length },
    ...QUESTION_CATEGORIES.map((category) => ({
      ...category,
      count: questions.filter((question) => question.category === category.value).length,
    })),
  ];

  const updateExpanded = (id: number) =>
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );

  const handleReorder = (activeId: number, overId: number) => {
    const next = arrayMove(
      questions,
      questions.findIndex((question) => question.id === activeId),
      questions.findIndex((question) => question.id === overId),
    );
    updateItems(next);
    updateOrder.mutate(next);
  };

  // 저장에 실패하면 쓰던 내용을 잃지 않게 성공한 뒤에만 작성 칸을 닫는다.
  const handleSave = (id: number | undefined, draft: Omit<JobQuestion, 'id'>) =>
    saveQuestion.mutate(
      { ...draft, id },
      {
        onSuccess: ({ data }) => {
          if (id === undefined) setExpandedIds((prev) => [...prev, data.id]);
          onEditingIdChange(null);
        },
      },
    );

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteQuestion.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(undefined) });
  };

  const isEmpty = !isPending && questions.length === 0 && editingId !== 'new';

  return (
    <DetailCard
      title='면접 예상 질문'
      description='이 공고의 면접을 대비해 질문과 답변을 정리하세요.'
      action={
        <div className='flex gap-2 max-lg:basis-full max-lg:*:grow'>
          <Button
            variant='Outline'
            size='m'
            icon={<Download />}
            onClick={() => setIsImportOpen(true)}
          >
            질문 은행에서 가져오기
          </Button>
          <Button
            size='m'
            icon={<Plus />}
            disabled={editingId !== null}
            onClick={() => onEditingIdChange('new')}
          >
            질문 추가
          </Button>
        </div>
      }
    >
      {isLoadingError ? (
        <p role='alert' className='py-6 text-center typo-caption-regular text-neutral-subtle'>
          질문을 불러오지 못했어요. 잠시 후 다시 시도해주세요
        </p>
      ) : isEmpty ? (
        <div className='rounded-[10px] bg-neutral-100'>
          <EmptyState
            title='아직 등록한 질문이 없어요'
            description={'예상 질문을 직접 추가하거나\n질문 은행에 정리해둔 질문을 가져와보세요'}
          />
        </div>
      ) : (
        <>
          <div className='hide-scrollbar flex gap-2 max-lg:overflow-x-auto'>
            {filters.map((item) => (
              <FilterTab
                key={item.label}
                selected={filter === item.value}
                count={item.count}
                onClick={() => setFilter(item.value)}
              >
                {item.label}
              </FilterTab>
            ))}
          </div>
          <SortableList
            ids={visibleQuestions
              .filter((question) => question.id !== editingId)
              .map((question) => question.id)}
            onReorder={handleReorder}
            className='flex flex-col gap-3'
          >
            {editingId === 'new' && (
              <JobQuestionEditor
                initialQuestion={{ ...NEW_QUESTION, category: filter ?? NEW_QUESTION.category }}
                isSaving={saveQuestion.isPending}
                onCancel={() => onEditingIdChange(null)}
                onSave={(draft) => handleSave(undefined, draft)}
              />
            )}
            {visibleQuestions.map((question) =>
              editingId === question.id ? (
                <JobQuestionEditor
                  key={question.id}
                  initialQuestion={question}
                  isSaving={saveQuestion.isPending}
                  onCancel={() => onEditingIdChange(null)}
                  onSave={(draft) => handleSave(question.id, draft)}
                />
              ) : (
                <QuestionItem
                  key={question.id}
                  id={question.id}
                  question={question.question}
                  answer={question.answer}
                  category={getCategoryBadge(question.category)}
                  transfer={{ label: '질문 은행에 저장', onClick: () => setSaveTarget(question) }}
                  isExpanded={expandedIds.includes(question.id)}
                  onToggle={() => updateExpanded(question.id)}
                  onEdit={() => onEditingIdChange(question.id)}
                  onDelete={() => setDeleteTarget(question)}
                />
              ),
            )}
          </SortableList>
        </>
      )}

      <ImportFromBankModal open={isImportOpen} onOpenChange={setIsImportOpen} jobId={jobId} />
      <SaveToBankModal question={saveTarget} onClose={() => setSaveTarget(undefined)} />
      <ConfirmModal
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(undefined)}
        type='Danger'
        title='질문을 삭제할까요?'
        description='삭제한 질문과 답변은 복구할 수 없어요. 질문 은행에 저장된 원본은 유지돼요.'
        confirmLabel='삭제'
        isPending={deleteQuestion.isPending}
        onConfirm={handleDeleteConfirm}
      />
    </DetailCard>
  );
};
