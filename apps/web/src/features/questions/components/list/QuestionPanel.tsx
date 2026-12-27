'use client';

import { useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { BankQuestionEditor } from '@/features/questions/components/list/BankQuestionEditor';
import { QuestionListEmpty } from '@/features/questions/components/list/QuestionListEmpty';
import { QuestionPanelHead } from '@/features/questions/components/list/QuestionPanelHead';
import { SendToJobModal } from '@/features/questions/components/posting/SendToJobModal';
import { useBankQuestionMutations } from '@/features/questions/hooks/useBankQuestionMutations';
import type { EditingQuestionId } from '@/features/questions/types/questions';
import { AddNextButton } from '@/shared/components/AddNextButton/AddNextButton';
import { ConfirmModal } from '@/shared/components/Modal/ConfirmModal';
import { Pagination } from '@/shared/components/Pagination/Pagination';
import { QuestionItem } from '@/shared/components/QuestionItem/QuestionItem';
import { SortableList } from '@/shared/components/SortableList/SortableList';
import type { BankCategory, BankQuestion } from '@/shared/types/questionBank';

const PAGE_SIZE = 10;

interface QuestionPanelProps {
  // undefined 는 '전체'
  category?: BankCategory;
  categories: BankCategory[];
  // 순서는 질문 은행 전체에서 매겨 다른 카테고리의 질문도 함께 보낸다.
  allQuestions: BankQuestion[];
  // 저장을 기다리지 않고 놓은 순서를 바로 보여 준다.
  onOrderChange: (questions: BankQuestion[]) => void;
  questions: BankQuestion[];
  editingId: EditingQuestionId;
  onEditingIdChange: (id: EditingQuestionId) => void;
  onAddCategory: () => void;
  onRenameCategory: () => void;
  onDeleteCategory: () => void;
}

// Figma 면접 질문 > QuestionPanel. 카테고리를 바꾸면 검색어와 페이지가 처음으로 돌아간다.
export const QuestionPanel = ({
  category,
  categories,
  allQuestions,
  onOrderChange,
  questions,
  editingId,
  onEditingIdChange,
  onAddCategory,
  onRenameCategory,
  onDeleteCategory,
}: QuestionPanelProps) => {
  const { saveQuestion, deleteQuestion, updateOrder } = useBankQuestionMutations();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [expandedIds, setExpandedIds] = useState<number[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<BankQuestion>();
  const [sendTarget, setSendTarget] = useState<BankQuestion>();

  const keyword = query.trim().toLowerCase();
  const filteredQuestions = questions.filter((question) =>
    question.question.toLowerCase().includes(keyword),
  );
  const totalPages = Math.ceil(filteredQuestions.length / PAGE_SIZE);
  // 질문을 지워 마지막 페이지가 비면 앞 페이지를 보여 준다.
  const currentPage = Math.min(page, Math.max(totalPages, 1));
  const pageQuestions = filteredQuestions.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const isEmpty = pageQuestions.length === 0 && editingId !== 'new';

  const updateExpanded = (id: number) =>
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );

  const getCategoryName = (id: number) => categories.find((item) => item.id === id)?.name ?? '';

  // 저장에 실패하면 쓰던 내용을 잃지 않게 성공한 뒤에만 작성 칸을 닫는다.
  const handleSave = (id: number | undefined, question: Omit<BankQuestion, 'id'>) =>
    saveQuestion.mutate({ ...question, id }, { onSuccess: () => onEditingIdChange(null) });

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteQuestion.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(undefined) });
  };

  const handleReorder = (activeId: number, overId: number) => {
    const next = arrayMove(
      allQuestions,
      allQuestions.findIndex((question) => question.id === activeId),
      allQuestions.findIndex((question) => question.id === overId),
    );
    onOrderChange(next);
    updateOrder.mutate(next);
  };

  return (
    <section className='flex min-w-0 flex-1 flex-col gap-4 rounded-[16px] bg-surface-card px-7 pt-6 pb-7 shadow-sm max-lg:p-4'>
      <QuestionPanelHead
        title={category?.name ?? '전체'}
        countLabel={keyword ? `검색 결과 ${filteredQuestions.length}개` : `${questions.length}개`}
        query={query}
        onQueryChange={(next) => {
          setQuery(next);
          setPage(1);
        }}
        onRename={category && onRenameCategory}
        onDelete={category && onDeleteCategory}
      />

      {isEmpty ? (
        // 질문은 카테고리 안에만 둘 수 있어, 카테고리가 없으면 먼저 만들게 한다.
        <QuestionListEmpty
          query={query.trim()}
          onAdd={categories.length > 0 ? () => onEditingIdChange('new') : onAddCategory}
        />
      ) : (
        <>
          <SortableList
            ids={pageQuestions
              .filter((question) => question.id !== editingId)
              .map((question) => question.id)}
            onReorder={handleReorder}
            className='flex flex-col gap-3'
          >
            {editingId === 'new' && (
              <BankQuestionEditor
                initialQuestion={{
                  categoryId: category?.id ?? categories[0].id,
                  question: '',
                  answer: '',
                }}
                categories={categories}
                canChangeCategory={!category}
                isSaving={saveQuestion.isPending}
                onCancel={() => onEditingIdChange(null)}
                onSave={(question) => handleSave(undefined, question)}
              />
            )}
            {pageQuestions.map((question) =>
              editingId === question.id ? (
                <BankQuestionEditor
                  key={question.id}
                  initialQuestion={question}
                  categories={categories}
                  canChangeCategory={!category}
                  isSaving={saveQuestion.isPending}
                  onCancel={() => onEditingIdChange(null)}
                  onSave={(next) => handleSave(question.id, next)}
                />
              ) : (
                <QuestionItem
                  key={question.id}
                  id={question.id}
                  question={question.question}
                  answer={question.answer}
                  category={{ label: getCategoryName(question.categoryId), color: 'Primary' }}
                  transfer={{ label: '공고로 보내기', onClick: () => setSendTarget(question) }}
                  isExpanded={expandedIds.includes(question.id)}
                  onToggle={() => updateExpanded(question.id)}
                  onEdit={() => onEditingIdChange(question.id)}
                  onDelete={() => setDeleteTarget(question)}
                />
              ),
            )}
          </SortableList>
          {editingId === null && (
            <AddNextButton label='질문 추가' onClick={() => onEditingIdChange('new')} />
          )}
          {totalPages > 1 && (
            <div className='flex justify-center pt-2'>
              <Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
            </div>
          )}
        </>
      )}

      <SendToJobModal question={sendTarget} onClose={() => setSendTarget(undefined)} />
      <ConfirmModal
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(undefined)}
        type='Danger'
        title='질문을 삭제할까요?'
        description='삭제한 질문과 답변은 복구할 수 없어요. 공고에 가져간 질문은 유지돼요.'
        confirmLabel='삭제'
        isPending={deleteQuestion.isPending}
        onConfirm={handleDeleteConfirm}
      />
    </section>
  );
};
