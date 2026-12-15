import { Body, Controller, Delete, Get, Param, Patch, Post, Put } from '@nestjs/common';
import { UserId } from '@/auth/decorators/auth.decorators.js';
import { invalid, isIds, isText, toId } from '@/common/utils/validation.js';
import { QuestionCategory } from '@/generated/prisma/client.js';
import { JobQuestionsService } from '@/job-questions/services/job-questions.service.js';

const isCategory = (value: unknown): value is QuestionCategory =>
  typeof value === 'string' && Object.hasOwn(QuestionCategory, value);

interface QuestionBody {
  category?: unknown;
  question?: unknown;
  answer?: unknown;
}

@Controller('jobs/:jobId/questions')
export class JobQuestionsController {
  constructor(private readonly questions: JobQuestionsService) {}

  @Get()
  findAll(@UserId() userId: number, @Param('jobId') jobId: string) {
    return this.questions.findAll(userId, toId(jobId));
  }

  @Post()
  create(@UserId() userId: number, @Param('jobId') jobId: string, @Body() body?: QuestionBody) {
    const { category, question, answer = '' } = body ?? {};
    if (!isCategory(category)) throw invalid('카테고리를');
    if (!isText(question)) throw invalid('질문을');
    if (typeof answer !== 'string') throw invalid('답변을');

    return this.questions.create(userId, toId(jobId), {
      category,
      question: question.trim(),
      answer,
    });
  }

  @Post('import')
  importFromBank(
    @UserId() userId: number,
    @Param('jobId') jobId: string,
    @Body() body?: { bankQuestionIds?: unknown; category?: unknown },
  ) {
    const { bankQuestionIds, category } = body ?? {};
    if (!isIds(bankQuestionIds) || bankQuestionIds.length === 0) throw invalid('가져올 질문을');
    if (!isCategory(category)) throw invalid('카테고리를');
    return this.questions.importFromBank(userId, toId(jobId), bankQuestionIds, category);
  }

  @Put('order')
  updateOrder(
    @UserId() userId: number,
    @Param('jobId') jobId: string,
    @Body() body?: { ids?: unknown },
  ) {
    if (!isIds(body?.ids)) throw invalid('질문 순서를');
    return this.questions.updateOrder(userId, toId(jobId), body.ids);
  }

  @Patch(':questionId')
  update(
    @UserId() userId: number,
    @Param('jobId') jobId: string,
    @Param('questionId') questionId: string,
    @Body() body?: QuestionBody,
  ) {
    const { category, question, answer } = body ?? {};
    if (category !== undefined && !isCategory(category)) throw invalid('카테고리를');
    if (question !== undefined && !isText(question)) throw invalid('질문을');
    if (answer !== undefined && typeof answer !== 'string') throw invalid('답변을');

    return this.questions.update(userId, toId(jobId), toId(questionId), {
      category,
      question: question?.trim(),
      answer,
    });
  }

  @Delete(':questionId')
  remove(
    @UserId() userId: number,
    @Param('jobId') jobId: string,
    @Param('questionId') questionId: string,
  ) {
    return this.questions.remove(userId, toId(jobId), toId(questionId));
  }
}
