'use client';

import { useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { Download, Plus } from 'lucide-react';
import { CategoryFormModal } from '@/features/questions/components/category/CategoryFormModal';
import { CategoryPanel } from '@/features/questions/components/category/CategoryPanel';
import { QuestionPanel } from '@/features/questions/components/list/QuestionPanel';
import { ImportFromPostingModal } from '@/features/questions/components/posting/ImportFromPostingModal';
import {
  MOCK_BANK_CATEGORIES,
  MOCK_BANK_QUESTIONS,
} from '@/features/questions/mocks/mockQuestionBank';
import type { CategoryFormMode, EditingQuestionId } from '@/features/questions/types/questions';
import { Button } from '@/shared/components/Button/Button';
import { ConfirmModal } from '@/shared/components/Modal/ConfirmModal';
import { createToast } from '@/shared/components/Toast/toastStore';
import type { BankQuestion } from '@/shared/types/questionBank';

let nextId = 1000;

export const QuestionsContainer = () => {
  // TODO(mock): 질문 은행 API 가 생기면 서버 데이터를 쓰고 변경마다 저장한다.
  const [categories, setCategories] = useState(MOCK_BANK_CATEGORIES);
  const [questions, setQuestions] = useState(MOCK_BANK_QUESTIONS);
  // undefined 는 '전체'
  const [categoryId, setCategoryId] = useState<number>();
  const [editingId, setEditingId] = useState<EditingQuestionId>(null);
  const [categoryFormMode, setCategoryFormMode] = useState<CategoryFormMode>();
  const [isDeleteCategoryOpen, setIsDeleteCategoryOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const category = categories.find((item) => item.id === categoryId);
  const categoryQuestions = category
    ? questions.filter((question) => question.categoryId === category.id)
    : questions;

  const updateCategory = (id?: number) => {
    setCategoryId(id);
    setEditingId(null);
  };

  const handleCategorySubmit = (name: string) => {
    if (categoryFormMode === 'rename') {
      setCategories((prev) =>
        prev.map((item) => (item.id === categoryId ? { ...item, name } : item)),
      );
    } else {
      const created = { id: nextId++, name };
      setCategories((prev) => [...prev, created]);
      updateCategory(created.id);
    }
    setCategoryFormMode(undefined);
  };

  const handleDeleteCategoryConfirm = () => {
    setCategories((prev) => prev.filter((item) => item.id !== categoryId));
    setQuestions((prev) => prev.filter((question) => question.categoryId !== categoryId));
    setIsDeleteCategoryOpen(false);
    updateCategory(undefined);
  };

  const handleSave = (id: EditingQuestionId, question: Omit<BankQuestion, 'id'>) => {
    if (id === 'new') {
      setQuestions((prev) => [{ ...question, id: nextId++ }, ...prev]);
    } else {
      setQuestions((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...question } : item)),
      );
    }
  };

  const updateOrder = (activeId: number, overId: number) =>
    setQuestions((prev) =>
      arrayMove(
        prev,
        prev.findIndex((question) => question.id === activeId),
        prev.findIndex((question) => question.id === overId),
      ),
    );

  const handleImport = (targetId: number, drafts: Omit<BankQuestion, 'id' | 'categoryId'>[]) => {
    setQuestions((prev) => [
      ...drafts.map((draft) => ({ ...draft, id: nextId++, categoryId: targetId })),
      ...prev,
    ]);
    setIsImportOpen(false);
    updateCategory(targetId);
    const name = categories.find((item) => item.id === targetId)?.name;
    createToast({ type: 'Success', message: `질문 ${drafts.length}개를 ‘${name}’에 가져왔어요` });
  };

  return (
    <div className='flex flex-col gap-6 pb-16'>
      <div className='flex justify-end gap-2'>
        <Button
          variant='Outline'
          size='m'
          icon={<Download />}
          disabled={categories.length === 0}
          onClick={() => setIsImportOpen(true)}
        >
          공고에서 가져오기
        </Button>
        <Button
          size='m'
          icon={<Plus />}
          disabled={categories.length === 0 || editingId !== null}
          onClick={() => setEditingId('new')}
        >
          질문 추가
        </Button>
      </div>

      <div className='flex items-start gap-5'>
        <CategoryPanel
          categories={categories}
          questions={questions}
          activeId={categoryId}
          onSelect={updateCategory}
          onAdd={() => setCategoryFormMode('create')}
        />
        <QuestionPanel
          key={categoryId ?? 'all'}
          category={category}
          categories={categories}
          questions={categoryQuestions}
          editingId={editingId}
          onEditingIdChange={setEditingId}
          onSave={handleSave}
          onDelete={(id) => setQuestions((prev) => prev.filter((question) => question.id !== id))}
          onReorder={updateOrder}
          onRenameCategory={() => setCategoryFormMode('rename')}
          onDeleteCategory={() => setIsDeleteCategoryOpen(true)}
        />
      </div>

      <CategoryFormModal
        mode={categoryFormMode}
        initialName={categoryFormMode === 'rename' ? category?.name : undefined}
        existingNames={categories.map((item) => item.name)}
        onClose={() => setCategoryFormMode(undefined)}
        onSubmit={handleCategorySubmit}
      />
      <ConfirmModal
        open={isDeleteCategoryOpen}
        onOpenChange={setIsDeleteCategoryOpen}
        type='Danger'
        title={`‘${category?.name}’ 카테고리를 삭제할까요?`}
        description={`카테고리에 포함된 질문 ${categoryQuestions.length}개도 함께 삭제되며 복구할 수 없어요. 공고에 가져간 질문은 유지돼요.`}
        confirmLabel='삭제'
        onConfirm={handleDeleteCategoryConfirm}
      />
      <ImportFromPostingModal
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        categories={categories}
        defaultCategoryId={categoryId ?? categories[0]?.id}
        onImport={handleImport}
      />
    </div>
  );
};
