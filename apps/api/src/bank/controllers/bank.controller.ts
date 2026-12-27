import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { UserId } from '@/auth/decorators/auth.decorators.js';
import { BankService } from '@/bank/services/bank.service.js';
import { invalid, isId, isIds, isText, toId } from '@/common/utils/validation.js';

interface QuestionBody {
  categoryId?: unknown;
  question?: unknown;
  answer?: unknown;
}

interface ImportBody {
  jobQuestionIds?: unknown;
  categoryId?: unknown;
  categoryName?: unknown;
  withAnswer?: unknown;
}

@Controller('bank')
export class BankController {
  constructor(private readonly bank: BankService) {}

  @Get('categories')
  findCategories(@UserId() userId: number) {
    return this.bank.findCategories(userId);
  }

  @Post('categories')
  createCategory(@UserId() userId: number, @Body() body?: { name?: unknown }) {
    if (!isText(body?.name)) throw invalid('카테고리 이름을');
    return this.bank.createCategory(userId, body.name.trim());
  }

  @Put('categories/order')
  updateCategoryOrder(@UserId() userId: number, @Body() body?: { ids?: unknown }) {
    if (!isIds(body?.ids)) throw invalid('카테고리 순서를');
    return this.bank.updateCategoryOrder(userId, body.ids);
  }

  @Patch('categories/:categoryId')
  updateCategory(
    @UserId() userId: number,
    @Param('categoryId') categoryId: string,
    @Body() body?: { name?: unknown },
  ) {
    if (!isText(body?.name)) throw invalid('카테고리 이름을');
    return this.bank.updateCategory(userId, toId(categoryId), body.name.trim());
  }

  @Delete('categories/:categoryId')
  removeCategory(@UserId() userId: number, @Param('categoryId') categoryId: string) {
    return this.bank.removeCategory(userId, toId(categoryId));
  }

  @Get('questions')
  findQuestions(
    @UserId() userId: number,
    @Query('categoryId') categoryId?: unknown,
    @Query('q') q: unknown = '',
  ) {
    if (categoryId !== undefined && typeof categoryId !== 'string') throw invalid('카테고리를');
    if (typeof q !== 'string') throw invalid('검색어를');
    const id = categoryId === undefined ? undefined : toId(categoryId);
    return this.bank.findQuestions(userId, id, q.trim());
  }

  @Post('questions')
  createQuestion(@UserId() userId: number, @Body() body?: QuestionBody) {
    const { categoryId, question, answer = '' } = body ?? {};
    if (!isId(categoryId)) throw invalid('카테고리를');
    if (!isText(question)) throw invalid('질문을');
    if (typeof answer !== 'string') throw invalid('답변을');
    return this.bank.createQuestion(userId, { categoryId, question: question.trim(), answer });
  }

  @Post('questions/import')
  importFromJob(@UserId() userId: number, @Body() body?: ImportBody) {
    const { jobQuestionIds, categoryId, categoryName, withAnswer = true } = body ?? {};
    if (!isIds(jobQuestionIds) || jobQuestionIds.length === 0) throw invalid('저장할 질문을');
    if (typeof withAnswer !== 'boolean') throw invalid('답변 저장 여부를');
    if (categoryName !== undefined) {
      if (!isText(categoryName)) throw invalid('카테고리 이름을');
      const category = { name: categoryName.trim() };
      return this.bank.importFromJob(userId, jobQuestionIds, category, withAnswer);
    }
    if (!isId(categoryId)) throw invalid('카테고리를');
    return this.bank.importFromJob(userId, jobQuestionIds, { id: categoryId }, withAnswer);
  }

  @Put('questions/order')
  updateOrder(@UserId() userId: number, @Body() body?: { ids?: unknown }) {
    if (!isIds(body?.ids)) throw invalid('질문 순서를');
    return this.bank.updateOrder(userId, body.ids);
  }

  @Patch('questions/:questionId')
  updateQuestion(
    @UserId() userId: number,
    @Param('questionId') questionId: string,
    @Body() body?: QuestionBody,
  ) {
    const { categoryId, question, answer } = body ?? {};
    if (categoryId !== undefined && !isId(categoryId)) throw invalid('카테고리를');
    if (question !== undefined && !isText(question)) throw invalid('질문을');
    if (answer !== undefined && typeof answer !== 'string') throw invalid('답변을');
    return this.bank.updateQuestion(userId, toId(questionId), {
      categoryId,
      question: question?.trim(),
      answer,
    });
  }

  @Delete('questions/:questionId')
  removeQuestion(@UserId() userId: number, @Param('questionId') questionId: string) {
    return this.bank.removeQuestion(userId, toId(questionId));
  }
}
