import { BankService } from '@/bank/services/bank.service.js';
import type { PrismaService } from '@/prisma/prisma.service.js';

describe('BankService', () => {
  const questions = { findMany: vi.fn(), aggregate: vi.fn(), createManyAndReturn: vi.fn() };
  const findJobQuestions = vi.fn();
  const findCategory = vi.fn();
  const findCategories = vi.fn();
  const executeRaw = vi.fn();
  const tx = {
    bankQuestion: questions,
    bankCategory: { findFirst: findCategory, findMany: findCategories },
    jobQuestion: { findMany: findJobQuestions },
  };
  const bank = new BankService({
    ...tx,
    $executeRaw: executeRaw,
    $transaction: (run: (client: typeof tx) => unknown) => run(tx),
  } as unknown as PrismaService);

  beforeEach(() => vi.resetAllMocks());

  it('순서는 내 질문 전체를 보낼 때만 바꾼다', async () => {
    questions.findMany.mockResolvedValue([{ id: 1 }, { id: 2 }]);

    for (const ids of [[1], [1, 3], [1, 2, 3]]) {
      await expect(bank.updateOrder(7, ids)).rejects.toMatchObject({ status: 400 });
    }
    expect(executeRaw).not.toHaveBeenCalled();

    await bank.updateOrder(7, [2, 1]);
    expect(executeRaw).toHaveBeenCalledOnce();
  });

  it('카테고리 순서는 내 카테고리 전체를 보낼 때만 바꾼다', async () => {
    findCategories.mockResolvedValue([{ id: 1 }, { id: 2 }]);

    for (const ids of [[1], [1, 3], [1, 2, 3]]) {
      await expect(bank.updateCategoryOrder(7, ids)).rejects.toMatchObject({ status: 400 });
    }
    expect(executeRaw).not.toHaveBeenCalled();

    await bank.updateCategoryOrder(7, [2, 1]);
    expect(executeRaw).toHaveBeenCalledOnce();
  });

  it('공고 질문을 목록 맨 위에 순서대로 넣고, 답변을 빼고 저장할 수 있다', async () => {
    findJobQuestions.mockResolvedValue([
      { question: 'q1', answer: 'a1' },
      { question: 'q2', answer: 'a2' },
    ]);
    findCategory.mockResolvedValue({ id: 5 });
    questions.aggregate.mockResolvedValue({ _min: { sortOrder: -3 } });

    await bank.importFromJob(7, [1, 2], { id: 5 }, false);

    expect(questions.createManyAndReturn.mock.calls[0][0].data).toEqual([
      { categoryId: 5, question: 'q1', answer: '', sortOrder: -5 },
      { categoryId: 5, question: 'q2', answer: '', sortOrder: -4 },
    ]);
  });

  it('남의 공고 질문이 섞이거나 남의 카테고리면 404 이고 저장하지 않는다', async () => {
    findJobQuestions.mockResolvedValue([{ question: 'q1', answer: '' }]);
    await expect(bank.importFromJob(7, [1, 2], { id: 5 }, true)).rejects.toMatchObject({
      status: 404,
    });

    findCategory.mockResolvedValue(null);
    await expect(bank.importFromJob(7, [1], { id: 5 }, true)).rejects.toMatchObject({
      status: 404,
    });
    expect(questions.createManyAndReturn).not.toHaveBeenCalled();
  });
});
