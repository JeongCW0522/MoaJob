import { ConflictException, Injectable } from '@nestjs/common';
import { invalid, isPrismaError, notFound } from '@/common/utils/validation.js';
import type { Prisma } from '@/generated/prisma/client.js';
import { PrismaService } from '@/prisma/prisma.service.js';

const categorySelect = { id: true, name: true } as const;
const questionSelect = { id: true, categoryId: true, question: true, answer: true } as const;

interface QuestionInput {
  categoryId: number;
  question: string;
  answer: string;
}

const toCategoryError = (error: unknown) => {
  if (isPrismaError(error, 'P2002')) {
    return new ConflictException({
      code: 'DUPLICATE_CATEGORY',
      message: '이미 같은 이름의 카테고리가 있어요',
    });
  }
  return isPrismaError(error, 'P2025') ? notFound('카테고리를') : error;
};

@Injectable()
export class BankService {
  constructor(private readonly prisma: PrismaService) {}

  findCategories(userId: number) {
    return this.prisma.bankCategory.findMany({
      where: { userId },
      select: categorySelect,
      orderBy: [{ sortOrder: { sort: 'asc', nulls: 'last' } }, { id: 'asc' }],
    });
  }

  async createCategory(userId: number, name: string) {
    try {
      return await this.prisma.bankCategory.create({
        data: { userId, name },
        select: categorySelect,
      });
    } catch (error) {
      throw toCategoryError(error);
    }
  }

  async updateCategory(userId: number, categoryId: number, name: string) {
    try {
      return await this.prisma.bankCategory.update({
        where: { id: categoryId, userId },
        data: { name },
        select: categorySelect,
      });
    } catch (error) {
      throw toCategoryError(error);
    }
  }

  // 안의 질문은 DB 에서 같이 지워진다.
  async removeCategory(userId: number, categoryId: number) {
    const { count } = await this.prisma.bankCategory.deleteMany({
      where: { id: categoryId, userId },
    });
    if (count === 0) throw notFound('카테고리를');
    return null;
  }

  async updateCategoryOrder(userId: number, ids: number[]) {
    const categories = await this.prisma.bankCategory.findMany({
      where: { userId },
      select: { id: true },
    });
    const owned = new Set(categories.map(({ id }) => id));
    if (owned.size !== ids.length || !ids.every((id) => owned.has(id))) {
      throw invalid('카테고리 순서를');
    }
    // 카테고리마다 UPDATE 를 보내지 않고 한 번에 바꾼다. 남의 id 는 위에서 걸렀다.
    await this.prisma.$executeRaw`
      UPDATE "BankCategory" AS c SET "sortOrder" = o.position
      FROM unnest(${ids}::int[]) WITH ORDINALITY AS o(id, position)
      WHERE c.id = o.id`;
    return null;
  }

  findQuestions(userId: number, categoryId: number | undefined, q: string) {
    return this.prisma.bankQuestion.findMany({
      where: {
        category: { userId },
        categoryId,
        ...(q && { question: { contains: q, mode: 'insensitive' } }),
      },
      select: questionSelect,
      orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }],
    });
  }

  async createQuestion(userId: number, question: QuestionInput) {
    await this.checkCategory(this.prisma, userId, question.categoryId);
    const [created] = await this.createOnTop(this.prisma, userId, [question]);
    return created;
  }

  async updateQuestion(userId: number, questionId: number, data: Partial<QuestionInput>) {
    if (data.categoryId !== undefined) {
      await this.checkCategory(this.prisma, userId, data.categoryId);
    }
    try {
      return await this.prisma.bankQuestion.update({
        where: { id: questionId, category: { userId } },
        data,
        select: questionSelect,
      });
    } catch (error) {
      if (isPrismaError(error, 'P2025')) throw notFound('질문을');
      throw error;
    }
  }

  async removeQuestion(userId: number, questionId: number) {
    const { count } = await this.prisma.bankQuestion.deleteMany({
      where: { id: questionId, category: { userId } },
    });
    if (count === 0) throw notFound('질문을');
    return null;
  }

  async updateOrder(userId: number, ids: number[]) {
    const questions = await this.prisma.bankQuestion.findMany({
      where: { category: { userId } },
      select: { id: true },
    });
    const owned = new Set(questions.map(({ id }) => id));
    if (owned.size !== ids.length || !ids.every((id) => owned.has(id))) {
      throw invalid('질문 순서를');
    }
    // 질문마다 UPDATE 를 보내지 않고 한 번에 바꾼다. 남의 id 는 위에서 걸렀다.
    await this.prisma.$executeRaw`
      UPDATE "BankQuestion" AS q SET "sortOrder" = o.position
      FROM unnest(${ids}::int[]) WITH ORDINALITY AS o(id, position)
      WHERE q.id = o.id`;
    return null;
  }

  async importFromJob(
    userId: number,
    jobQuestionIds: number[],
    category: { id: number } | { name: string },
    withAnswer: boolean,
  ) {
    const jobQuestions = await this.prisma.jobQuestion.findMany({
      where: { id: { in: jobQuestionIds }, job: { userId } },
      select: { question: true, answer: true },
      orderBy: [{ jobId: 'desc' }, { sortOrder: 'asc' }, { id: 'desc' }],
    });
    if (jobQuestions.length !== jobQuestionIds.length) throw notFound('질문을');

    try {
      // 질문 저장에 실패하면 새로 만든 빈 카테고리도 남기지 않는다.
      return await this.prisma.$transaction(async (tx) => {
        let categoryId: number;
        if ('name' in category) {
          const created = await tx.bankCategory.create({ data: { userId, name: category.name } });
          categoryId = created.id;
        } else {
          await this.checkCategory(tx, userId, category.id);
          categoryId = category.id;
        }
        return this.createOnTop(
          tx,
          userId,
          jobQuestions.map(({ question, answer }) => ({
            categoryId,
            question,
            answer: withAnswer ? answer : '',
          })),
        );
      });
    } catch (error) {
      throw toCategoryError(error);
    }
  }

  private async checkCategory(tx: Prisma.TransactionClient, userId: number, categoryId: number) {
    const category = await tx.bankCategory.findFirst({
      where: { id: categoryId, userId },
      select: { id: true },
    });
    if (!category) throw notFound('카테고리를');
  }

  // 받은 순서를 지키면서 목록 맨 위에 넣는다.
  private async createOnTop(
    tx: Prisma.TransactionClient,
    userId: number,
    questions: QuestionInput[],
  ) {
    const { _min } = await tx.bankQuestion.aggregate({
      where: { category: { userId } },
      _min: { sortOrder: true },
    });
    const start = (_min.sortOrder ?? 0) - questions.length;
    return tx.bankQuestion.createManyAndReturn({
      data: questions.map((question, index) => ({ ...question, sortOrder: start + index })),
      select: questionSelect,
    });
  }
}
