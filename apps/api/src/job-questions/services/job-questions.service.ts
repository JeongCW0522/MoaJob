import { Injectable } from '@nestjs/common';
import { invalid, isPrismaError, notFound } from '@/common/utils/validation.js';
import type { QuestionCategory } from '@/generated/prisma/client.js';
import { PrismaService } from '@/prisma/prisma.service.js';

const select = { id: true, category: true, question: true, answer: true } as const;

interface QuestionInput {
  category: QuestionCategory;
  question: string;
  answer: string;
}

@Injectable()
export class JobQuestionsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: number, jobId: number) {
    await this.checkJob(userId, jobId);
    return this.prisma.jobQuestion.findMany({
      where: { jobId },
      select,
      orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }],
    });
  }

  async create(userId: number, jobId: number, question: QuestionInput) {
    await this.checkJob(userId, jobId);
    const [created] = await this.createOnTop(jobId, [question]);
    return created;
  }

  async importFromBank(
    userId: number,
    jobId: number,
    bankQuestionIds: number[],
    category: QuestionCategory,
  ) {
    await this.checkJob(userId, jobId);
    const bankQuestions = await this.prisma.bankQuestion.findMany({
      where: { id: { in: bankQuestionIds }, category: { userId } },
      select: { question: true, answer: true },
      orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }],
    });
    if (bankQuestions.length !== bankQuestionIds.length) throw notFound('질문을');
    return this.createOnTop(
      jobId,
      bankQuestions.map((question) => ({ ...question, category })),
    );
  }

  async update(userId: number, jobId: number, questionId: number, data: Partial<QuestionInput>) {
    try {
      return await this.prisma.jobQuestion.update({
        where: { id: questionId, jobId, job: { userId } },
        data,
        select,
      });
    } catch (error) {
      if (isPrismaError(error, 'P2025')) throw notFound('질문을');
      throw error;
    }
  }

  async remove(userId: number, jobId: number, questionId: number) {
    const { count } = await this.prisma.jobQuestion.deleteMany({
      where: { id: questionId, jobId, job: { userId } },
    });
    if (count === 0) throw notFound('질문을');
    return null;
  }

  async updateOrder(userId: number, jobId: number, ids: number[]) {
    await this.checkJob(userId, jobId);
    const questions = await this.prisma.jobQuestion.findMany({
      where: { jobId },
      select: { id: true },
    });
    const owned = new Set(questions.map(({ id }) => id));
    if (owned.size !== ids.length || !ids.every((id) => owned.has(id))) {
      throw invalid('질문 순서를');
    }
    // 질문마다 UPDATE 를 보내지 않고 한 번에 바꾼다. 남의 id 는 위에서 걸렀다.
    await this.prisma.$executeRaw`
      UPDATE "JobQuestion" AS q SET "sortOrder" = o.position
      FROM unnest(${ids}::int[]) WITH ORDINALITY AS o(id, position)
      WHERE q.id = o.id`;
    return null;
  }

  // 남의 공고도 404 로 답해 있는지조차 알리지 않는다.
  private async checkJob(userId: number, jobId: number) {
    const job = await this.prisma.job.findFirst({
      where: { id: jobId, userId },
      select: { id: true },
    });
    if (!job) throw notFound('공고를');
  }

  // 받은 순서를 지키면서 목록 맨 위에 넣는다.
  private async createOnTop(jobId: number, questions: QuestionInput[]) {
    const { _min } = await this.prisma.jobQuestion.aggregate({
      where: { jobId },
      _min: { sortOrder: true },
    });
    const start = (_min.sortOrder ?? 0) - questions.length;
    return this.prisma.jobQuestion.createManyAndReturn({
      data: questions.map((question, index) => ({ ...question, jobId, sortOrder: start + index })),
      select,
    });
  }
}
