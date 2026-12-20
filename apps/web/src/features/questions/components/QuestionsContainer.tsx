'use client';

import { useState } from 'react';
import { Download, Plus } from 'lucide-react';
import { CategoryFormModal } from '@/features/questions/components/category/CategoryFormModal';
import { CategoryPanel } from '@/features/questions/components/category/CategoryPanel';
import { QuestionPanel } from '@/features/questions/components/list/QuestionPanel';
import { ImportFromPostingModal } from '@/features/questions/components/posting/ImportFromPostingModal';
import { useBankCategoryMutations } from '@/features/questions/hooks/useBankCategoryMutations';
import type { CategoryFormMode, EditingQuestionId } from '@/features/questions/types/questions';
import { Button } from '@/shared/components/Button/Button';
import { CategoryTabs } from '@/shared/components/CategoryTabs/CategoryTabs';
import { ConfirmModal } from '@/shared/components/Modal/ConfirmModal';
import { useBankCategories } from '@/shared/hooks/useBankCategories';
import { useBankQuestions } from '@/shared/hooks/useBankQuestions';
import { useDropOrder } from '@/shared/hooks/useDropOrder';
import type { BankQuestion } from '@/shared/types/questionBank';

const NO_QUESTIONS: BankQuestion[] = [];

export const QuestionsContainer = () => {
  const categoriesQuery = useBankCategories();
  const questionsQuery = useBankQuestions();
  const { items: questions, updateItems } = useDropOrder(questionsQuery.data ?? NO_QUESTIONS);
  const { saveCategory, deleteCategory } = useBankCategoryMutations();
  // undefined 는 '전체'
  const [categoryId, setCategoryId] = useState<number>();
  const [editingId, setEditingId] = useState<EditingQuestionId>(null);
  const [categoryFormMode, setCategoryFormMode] = useState<CategoryFormMode>();
  const [isDeleteCategoryOpen, setIsDeleteCategoryOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  // TODO(design): 로딩 시안이 정해지면 스켈레톤을 그린다.
  if (categoriesQuery.isPending || questionsQuery.isPending) return null;
  // 처음부터 못 받았을 때만 app/error.tsx 의 '일시적인 오류' 화면을 보여 준다.
  if (!categoriesQuery.data || !questionsQuery.data) {
    throw categoriesQuery.error ?? questionsQuery.error;
  }

  const categories = categoriesQuery.data;
  const category = categories.find((item) => item.id === categoryId);
  const categoryQuestions = category
    ? questions.filter((question) => question.categoryId === category.id)
    : questions;

  const updateCategory = (id?: number) => {
    setCategoryId(id);
    setEditingId(null);
  };

  const handleCategorySubmit = (name: string) => {
    const isRename = categoryFormMode === 'rename';
    saveCategory.mutate(
      { id: isRename ? categoryId : undefined, name },
      {
        onSuccess: ({ data }) => {
          if (!isRename) updateCategory(data.id);
          setCategoryFormMode(undefined);
        },
      },
    );
  };

  const handleDeleteCategoryConfirm = () => {
    if (!category) return;
    deleteCategory.mutate(category.id, {
      onSuccess: () => {
        setIsDeleteCategoryOpen(false);
        updateCategory(undefined);
      },
    });
  };

  return (
    <div className='flex flex-col gap-4 pb-6 lg:gap-6 lg:pb-16'>
      <div className='flex justify-end gap-2 max-lg:*:flex-1'>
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

      <div className='flex items-start gap-5 max-lg:flex-col max-lg:items-stretch max-lg:gap-3'>
        <div className='flex items-center gap-2 lg:hidden'>
          <CategoryTabs
            categories={categories}
            questions={questions}
            activeId={categoryId}
            onSelect={updateCategory}
            className='min-w-0 flex-1'
          />
          <Button
            variant='Outline'
            size='m'
            icon={<Plus />}
            aria-label='카테고리 추가'
            onClick={() => setCategoryFormMode('create')}
            className='bg-surface-card'
          />
        </div>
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
          allQuestions={questions}
          onOrderChange={updateItems}
          questions={categoryQuestions}
          editingId={editingId}
          onEditingIdChange={setEditingId}
          onAddCategory={() => setCategoryFormMode('create')}
          onRenameCategory={() => setCategoryFormMode('rename')}
          onDeleteCategory={() => setIsDeleteCategoryOpen(true)}
        />
      </div>

      <CategoryFormModal
        mode={categoryFormMode}
        initialName={categoryFormMode === 'rename' ? category?.name : undefined}
        existingNames={categories.map((item) => item.name)}
        onClose={() => setCategoryFormMode(undefined)}
        isPending={saveCategory.isPending}
        onSubmit={handleCategorySubmit}
      />
      <ConfirmModal
        open={isDeleteCategoryOpen}
        onOpenChange={setIsDeleteCategoryOpen}
        type='Danger'
        title={`‘${category?.name}’ 카테고리를 삭제할까요?`}
        description={`카테고리에 포함된 질문 ${categoryQuestions.length}개도 함께 삭제되며 복구할 수 없어요. 공고에 가져간 질문은 유지돼요.`}
        confirmLabel='삭제'
        isPending={deleteCategory.isPending}
        onConfirm={handleDeleteCategoryConfirm}
      />
      <ImportFromPostingModal
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        categories={categories}
        defaultCategoryId={categoryId ?? categories[0]?.id}
        onImported={updateCategory}
      />
    </div>
  );
};
