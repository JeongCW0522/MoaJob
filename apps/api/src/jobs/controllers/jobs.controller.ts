import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { UserId } from '@/auth/decorators/auth.decorators.js';
import { JobsService } from '@/jobs/services/jobs.service.js';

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
