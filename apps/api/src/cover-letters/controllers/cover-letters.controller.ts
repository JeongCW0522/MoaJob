import { Body, Controller, Delete, Get, Param, Patch, Post, Put } from '@nestjs/common';
import { UserId } from '@/auth/decorators/auth.decorators.js';
import { invalid, isIds, isText, toId } from '@/common/utils/validation.js';
import { CoverLettersService } from '@/cover-letters/services/cover-letters.service.js';

interface CoverLetterBody {
  question?: unknown;
  answer?: unknown;
}

@Controller()
export class CoverLettersController {
  constructor(private readonly coverLetters: CoverLettersService) {}

  @Get('cover-letters')
  findJobs(@UserId() userId: number) {
    return this.coverLetters.findJobs(userId);
  }

  @Patch('cover-letters/jobs')
  updateJobs(
    @UserId() userId: number,
    @Body() body?: { addedIds?: unknown; removedIds?: unknown },
  ) {
    const { addedIds, removedIds } = body ?? {};
    // 같은 공고가 양쪽에 있으면 넣을지 뺄지 알 수 없다.
    if (!isIds(addedIds) || !isIds(removedIds) || !isIds([...addedIds, ...removedIds])) {
      throw invalid('공고를');
    }
    return this.coverLetters.updateJobs(userId, addedIds, removedIds);
  }

  @Get('jobs/:jobId/cover-letters')
  findAll(@UserId() userId: number, @Param('jobId') jobId: string) {
    return this.coverLetters.findAll(userId, toId(jobId));
  }

  @Post('jobs/:jobId/cover-letters')
  create(@UserId() userId: number, @Param('jobId') jobId: string, @Body() body?: CoverLetterBody) {
    const { question, answer = '' } = body ?? {};
    if (!isText(question)) throw invalid('문항을');
    if (typeof answer !== 'string') throw invalid('답변을');

    return this.coverLetters.create(userId, toId(jobId), { question: question.trim(), answer });
  }

  @Put('jobs/:jobId/cover-letters/order')
  updateOrder(
    @UserId() userId: number,
    @Param('jobId') jobId: string,
    @Body() body?: { ids?: unknown },
  ) {
    if (!isIds(body?.ids)) throw invalid('문항 순서를');
    return this.coverLetters.updateOrder(userId, toId(jobId), body.ids);
  }

  @Patch('jobs/:jobId/cover-letters/:coverLetterId')
  update(
    @UserId() userId: number,
    @Param('jobId') jobId: string,
    @Param('coverLetterId') coverLetterId: string,
    @Body() body?: CoverLetterBody,
  ) {
    const { question, answer } = body ?? {};
    if (question !== undefined && !isText(question)) throw invalid('문항을');
    if (answer !== undefined && typeof answer !== 'string') throw invalid('답변을');

    return this.coverLetters.update(userId, toId(jobId), toId(coverLetterId), {
      question: question?.trim(),
      answer,
    });
  }

  @Delete('jobs/:jobId/cover-letters/:coverLetterId')
  remove(
    @UserId() userId: number,
    @Param('jobId') jobId: string,
    @Param('coverLetterId') coverLetterId: string,
  ) {
    return this.coverLetters.remove(userId, toId(jobId), toId(coverLetterId));
  }
}
