import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { UserId } from '@/auth/decorators/auth.decorators.js';
import { JOB_FILTERS, type JobFilter, JobsService } from '@/jobs/services/jobs.service.js';

const invalid = (label: string) =>
  new BadRequestException({ code: 'VALIDATION_ERROR', message: `${label} 확인해주세요` });

const isText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim() !== '';

// 13월처럼 읽지 못하는 날짜와 2월 30일처럼 다른 날로 넘어가는 날짜를 모두 거른다.
const isDate = (value: unknown): value is string =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(value).toISOString().startsWith(value);

// 숫자가 아닌 id 도 없는 공고와 같이 404 로 답하도록 0 으로 바꾼다.
const toJobId = (jobId: string) => (/^\d{1,9}$/.test(jobId) ? Number(jobId) : 0);

interface CreateJobBody {
  url?: unknown;
  company?: unknown;
  position?: unknown;
  source?: unknown;
  employmentType?: unknown;
  dueDate?: unknown;
}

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

  @Get(':jobId')
  findOne(@UserId() userId: number, @Param('jobId') jobId: string) {
    return this.jobs.findOne(userId, toJobId(jobId));
  }

  @Delete(':jobId')
  remove(@UserId() userId: number, @Param('jobId') jobId: string) {
    return this.jobs.remove(userId, toJobId(jobId));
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
