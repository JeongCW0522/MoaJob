import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { UserId } from '@/auth/decorators/auth.decorators.js';
import { invalid, isDate, isIds, isText, toId } from '@/common/utils/validation.js';
import { StageResult } from '@/generated/prisma/client.js';
import { JOB_FILTERS, type JobFilter, JobsService, STAGES } from '@/jobs/services/jobs.service.js';

interface CreateJobBody {
  url?: unknown;
  company?: unknown;
  position?: unknown;
  source?: unknown;
  employmentType?: unknown;
  dueDate?: unknown;
}

interface UpdateJobBody extends Omit<CreateJobBody, 'url'> {
  appliedDate?: unknown;
  isClosed?: unknown;
}

const isResult = (value: unknown): value is StageResult =>
  typeof value === 'string' && Object.hasOwn(StageResult, value);

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobs: JobsService) {}

  @Get()
  findAll(
    @UserId() userId: number,
    @Query('filter') filter: unknown = 'all',
    @Query('q') q: unknown = '',
  ) {
    if (!JOB_FILTERS.includes(filter as JobFilter)) throw invalid('필터를');
    if (typeof q !== 'string') throw invalid('검색어를');
    return this.jobs.findAll(userId, filter as JobFilter, q.trim());
  }

  // ':jobId' 보다 먼저 선언해야 questions 를 공고 id 로 읽지 않는다.
  @Get('questions')
  findQuestionGroups(@UserId() userId: number) {
    return this.jobs.findQuestionGroups(userId);
  }

  @Put('order')
  updateOrder(@UserId() userId: number, @Body() body?: { ids?: unknown }) {
    if (!isIds(body?.ids)) throw invalid('공고 순서를');
    return this.jobs.updateOrder(userId, body.ids);
  }

  @Get(':jobId')
  findOne(@UserId() userId: number, @Param('jobId') jobId: string) {
    return this.jobs.findOne(userId, toId(jobId));
  }

  @Patch(':jobId')
  update(@UserId() userId: number, @Param('jobId') jobId: string, @Body() body?: UpdateJobBody) {
    const { company, position, source, employmentType, dueDate, appliedDate, isClosed } =
      body ?? {};
    if (company !== undefined && !isText(company)) throw invalid('회사명을');
    if (position !== undefined && !isText(position)) throw invalid('포지션을');
    if (source !== undefined && !isText(source)) throw invalid('출처를');
    if (employmentType !== undefined && !isText(employmentType)) throw invalid('고용 형태를');
    if (dueDate !== undefined && dueDate !== null && !isDate(dueDate)) throw invalid('마감일을');
    if (appliedDate !== undefined && appliedDate !== null && !isDate(appliedDate)) {
      throw invalid('지원 일자를');
    }
    if (isClosed !== undefined && typeof isClosed !== 'boolean') throw invalid('마감 여부를');

    return this.jobs.update(userId, toId(jobId), {
      company: company?.trim(),
      position: position?.trim(),
      source: source?.trim(),
      employmentType: employmentType?.trim(),
      dueDate: dueDate && new Date(dueDate),
      appliedDate: appliedDate && new Date(appliedDate),
      isClosed,
    });
  }

  @Patch(':jobId/stages')
  updateStages(
    @UserId() userId: number,
    @Param('jobId') jobId: string,
    @Body() body?: Partial<Record<(typeof STAGES)[number], unknown>>,
  ) {
    const stages = STAGES.flatMap((stage) => {
      const result = body?.[stage];
      if (result === undefined) return [];
      if (!isResult(result)) throw invalid('전형 결과를');
      return [{ stage, result }];
    });
    return this.jobs.updateStages(userId, toId(jobId), stages);
  }

  @Put(':jobId/retrospect')
  updateRetrospect(
    @UserId() userId: number,
    @Param('jobId') jobId: string,
    @Body() body?: { retrospect?: unknown },
  ) {
    if (typeof body?.retrospect !== 'string') throw invalid('회고를');
    return this.jobs.update(userId, toId(jobId), { retrospect: body.retrospect });
  }

  @Delete(':jobId')
  remove(@UserId() userId: number, @Param('jobId') jobId: string) {
    return this.jobs.remove(userId, toId(jobId));
  }

  @Post()
  create(@UserId() userId: number, @Body() body?: CreateJobBody) {
    const { url, company, position, source, employmentType, dueDate = null } = body ?? {};
    if (!isText(url) || !URL.canParse(url)) throw invalid('공고 링크를');
    if (!isText(company)) throw invalid('회사명을');
    if (!isText(position)) throw invalid('포지션을');
    if (!isText(source)) throw invalid('출처를');
    if (!isText(employmentType)) throw invalid('고용 형태를');
    if (dueDate !== null && !isDate(dueDate)) throw invalid('마감일을');

    return this.jobs.create(userId, {
      url: url.trim(),
      company: company.trim(),
      position: position.trim(),
      source: source.trim(),
      employmentType: employmentType.trim(),
      dueDate,
    });
  }
}
