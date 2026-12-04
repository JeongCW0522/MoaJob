'use client';

import { useId, useState } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Download, Plus } from 'lucide-react';
import { DetailCard } from '@/features/job-detail/components/DetailCard';
import { ImportFromBankModal } from '@/features/job-detail/components/bank/ImportFromBankModal';
import { QuestionEditor } from '@/features/job-detail/components/questions/QuestionEditor';
import { QuestionItem } from '@/features/job-detail/components/questions/QuestionItem';
import { SaveToBankModal } from '@/features/job-detail/components/bank/SaveToBankModal';
import type { JobQuestion } from '@/features/job-detail/types/jobDetail';
import { Button } from '@/shared/components/Button/Button';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { FilterTab } from '@/shared/components/FilterTab/FilterTab';
import { ConfirmModal } from '@/shared/components/Modal/ConfirmModal';
import { createToast } from '@/shared/components/Toast/toastStore';
import { QUESTION_CATEGORIES } from '@/shared/constants/questionCategories';
import type { QuestionCategory } from '@/shared/types/question';

// 'new' 는 목록 맨 위에서 새 질문을 쓰는 중이라는 뜻이다.
export type EditingQuestionId = number | 'new' | null;

const NEW_QUESTION: Omit<JobQuestion, 'id'> = { category: 'tech', question: '', answer: '' };

let nextQuestionId = 1000;

// dnd-kit 의 기본 화면 낭독기 안내는 영어라 한국어로 바꾼다.
const SCREEN_READER_INSTRUCTIONS = {
  draggable: '스페이스바로 질문을 들고 위아래 방향키로 옮긴 뒤 스페이스바로 내려놓아요.',
};
const ANNOUNCEMENTS: Announcements = {
  onDragStart: () => '질문을 들었어요.',
  onDragOver: () => '질문을 옮기고 있어요.',
  onDragEnd: ({ over }) => (over ? '질문을 내려놓았어요.' : '질문을 제자리에 두었어요.'),
  onDragCancel: () => '옮기기를 취소했어요.',
};

interface QuestionsCardProps {
  initialQuestions: JobQuestion[];
  editingId: EditingQuestionId;
  onEditingIdChange: (id: EditingQuestionId) => void;
}

// Figma 공고 상세 > 면접 예상 질문
export const QuestionsCard = ({
  initialQuestions,
  editingId,
  onEditingIdChange,
}: QuestionsCardProps) => {
  // TODO(mock): 질문 API 가 생기면 서버 목록을 쓰고 변경마다 저장한다.
  const [questions, setQuestions] = useState(initialQuestions);
  const [filter, setFilter] = useState<QuestionCategory>();
  const [expandedIds, setExpandedIds] = useState<number[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<JobQuestion>();
  const [saveTarget, setSaveTarget] = useState<JobQuestion>();
  const [isImportOpen, setIsImportOpen] = useState(false);
  // 서버와 브라우저의 접근성 id 가 달라 생기는 hydration 경고를 막는다.
  const dndId = useId();
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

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

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    setQuestions((prev) =>
      arrayMove(
        prev,
        prev.findIndex((question) => question.id === active.id),
        prev.findIndex((question) => question.id === over.id),
      ),
    );
  };

  const handleSave = (id: EditingQuestionId, draft: Omit<JobQuestion, 'id'>) => {
    if (id === 'new') {
      const created = { ...draft, id: nextQuestionId++ };
      setQuestions((prev) => [created, ...prev]);
      setExpandedIds((prev) => [...prev, created.id]);
    } else {
      setQuestions((prev) =>
        prev.map((question) => (question.id === id ? { ...question, ...draft } : question)),
      );
    }
    onEditingIdChange(null);
  };

  const handleImport = (drafts: Omit<JobQuestion, 'id'>[]) => {
    setQuestions((prev) => [
      ...drafts.map((draft) => ({ ...draft, id: nextQuestionId++ })),
      ...prev,
    ]);
    setIsImportOpen(false);
    createToast({ type: 'Success', message: `질문 ${drafts.length}개를 가져왔어요` });
  };

  const handleDeleteConfirm = () => {
    setQuestions((prev) => prev.filter((question) => question.id !== deleteTarget?.id));
    setDeleteTarget(undefined);
  };

  const isEmpty = questions.length === 0 && editingId !== 'new';

  return (
    <DetailCard
      title='면접 예상 질문'
      description='이 공고의 면접을 대비해 질문과 답변을 정리하세요.'
      action={
        <div className='flex gap-2'>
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
      {isEmpty ? (
        <div className='rounded-[10px] bg-neutral-100'>
          <EmptyState
            title='아직 등록한 질문이 없어요'
            description={'예상 질문을 직접 추가하거나\n질문 은행에 정리해둔 질문을 가져와보세요'}
          />
        </div>
      ) : (
        <>
          <div className='flex gap-2'>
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
          <DndContext
            id={dndId}
            sensors={sensors}
            collisionDetection={closestCenter}
            accessibility={{
              screenReaderInstructions: SCREEN_READER_INSTRUCTIONS,
              announcements: ANNOUNCEMENTS,
            }}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={visibleQuestions
                .filter((question) => question.id !== editingId)
                .map((question) => question.id)}
              strategy={verticalListSortingStrategy}
            >
              <ul className='flex flex-col gap-3'>
                {editingId === 'new' && (
                  <QuestionEditor
                    initialQuestion={{ ...NEW_QUESTION, category: filter ?? NEW_QUESTION.category }}
                    onCancel={() => onEditingIdChange(null)}
                    onSave={(draft) => handleSave('new', draft)}
                  />
                )}
                {visibleQuestions.map((question) =>
                  editingId === question.id ? (
                    <QuestionEditor
                      key={question.id}
                      initialQuestion={question}
                      onCancel={() => onEditingIdChange(null)}
                      onSave={(draft) => handleSave(question.id, draft)}
                    />
                  ) : (
                    <QuestionItem
                      key={question.id}
                      question={question}
                      isExpanded={expandedIds.includes(question.id)}
                      onToggle={() => updateExpanded(question.id)}
                      onEdit={() => onEditingIdChange(question.id)}
                      onSaveToBank={() => setSaveTarget(question)}
                      onDelete={() => setDeleteTarget(question)}
                    />
                  ),
                )}
              </ul>
            </SortableContext>
          </DndContext>
        </>
      )}

      <ImportFromBankModal
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        onImport={handleImport}
      />
      <SaveToBankModal question={saveTarget} onClose={() => setSaveTarget(undefined)} />
      <ConfirmModal
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(undefined)}
        type='Danger'
        title='질문을 삭제할까요?'
        description='삭제한 질문과 답변은 복구할 수 없어요. 질문 은행에 저장된 원본은 유지돼요.'
        confirmLabel='삭제'
        onConfirm={handleDeleteConfirm}
      />
    </DetailCard>
  );
};
