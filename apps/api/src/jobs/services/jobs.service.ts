import { ConflictException, Injectable } from '@nestjs/common';
import { invalid, isPrismaError, notFound } from '@/common/utils/validation.js';
import type { Prisma, SelectionStage, StageResult } from '@/generated/prisma/client.js';
import {
  getDday,
  getStatus,
  type JobStatus,
  toDateString,
  toKstDate,
} from '@/jobs/utils/job-status.js';
import { PrismaService } from '@/prisma/prisma.service.js';

export const STAGES = ['document', 'assignment', 'first', 'second', 'final'] as const;

export const JOB_FILTERS = ['all', 'passed', 'rejected', 'closed'] as const;
export type JobFilter = (typeof JOB_FILTERS)[number];

const FILTER_STATUS: Record<Exclude<JobFilter, 'all'>, JobStatus> = {
  passed: 'final',
  rejected: 'rejected',
  closed: 'closed',
};

const withStages = { stages: { select: { stage: true, result: true } } } as const;

const toDetail = (job: Prisma.JobGetPayload<{ include: typeof withStages }>) => ({
  id: job.id,
  url: job.url,
  company: job.company,
  position: job.position,
  source: job.source,
  employmentType: job.employmentType,
  dueDate: job.dueDate && toDateString(job.dueDate),
  appliedDate: job.appliedDate && toDateString(job.appliedDate),
  isClosed: job.isClosed,
  stages: Object.fromEntries(job.stages.map(({ stage, result }) => [stage, result])),
  retrospect: job.retrospect,
  updatedAt: job.updatedAt,
});

@Injectable()
export class JobsService {
  constructor(private readonly prisma: PrismaService) {}

  // 상태는 계산 값이라 DB 에서 거르지 못한다. 검색어만 DB 에서 거르고 필터는 계산한 뒤에 거른다.
  async findAll(userId: number, filter: JobFilter, q: string) {
    const jobs = await this.prisma.job.findMany({
      where: {
        userId,
        ...(q && {
          OR: [
            { company: { contains: q, mode: 'insensitive' } },
            { position: { contains: q, mode: 'insensitive' } },
          ],
        }),
      },
      include: withStages,
      orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }],
    });

    const now = new Date();
    return jobs
      .map((job) => ({
        id: job.id,
        company: job.company,
        position: job.position,
        source: job.source,
        employmentType: job.employmentType,
        dueDate: job.dueDate && toDateString(job.dueDate),
        dday: getDday(job.dueDate, now),
        status: getStatus(job),
        isClosed: job.isClosed,
        url: job.url,
        createdAt: toKstDate(job.createdAt),
        appliedDate: job.appliedDate && toDateString(job.appliedDate),
      }))
      .filter((job) => filter === 'all' || job.status === FILTER_STATUS[filter]);
  }

  // 남의 공고도 404 로 답해 있는지조차 알리지 않는다.
  async findOne(userId: number, jobId: number) {
    const job = await this.prisma.job.findFirst({
      where: { id: jobId, userId },
      include: withStages,
    });
    if (!job) throw notFound('공고를');
    return toDetail(job);
  }

  // 질문이 하나 이상 있는 공고만 준다.
  findQuestionGroups(userId: number) {
    return this.prisma.job.findMany({
      where: { userId, questions: { some: {} } },
      select: {
        id: true,
        company: true,
        position: true,
        questions: {
          select: { id: true, category: true, question: true, answer: true },
          orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }],
        },
      },
      orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }],
    });
  }

  async update(userId: number, jobId: number, data: Prisma.JobUpdateInput) {
    try {
      const job = await this.prisma.job.update({
        where: { id: jobId, userId },
        data,
        include: withStages,
      });
      return toDetail(job);
    } catch (error) {
      if (isPrismaError(error, 'P2025')) throw notFound('공고를');
      throw error;
    }
  }

  updateStages(
    userId: number,
    jobId: number,
    stages: { stage: SelectionStage; result: StageResult }[],
  ) {
    return this.update(userId, jobId, {
      // 단계만 바꾸면 Job 행은 그대로라 "자동 저장됨" 에 쓰는 시각을 직접 바꾼다.
      updatedAt: new Date(),
      stages: {
        update: stages.map(({ stage, result }) => ({
          where: { jobId_stage: { jobId, stage } },
          data: { result },
        })),
      },
    });
  }

  async updateOrder(userId: number, ids: number[]) {
    const jobs = await this.prisma.job.findMany({ where: { userId }, select: { id: true } });
    const owned = new Set(jobs.map(({ id }) => id));
    if (owned.size !== ids.length || !ids.every((id) => owned.has(id))) {
      throw invalid('공고 순서를');
    }
    // 공고마다 UPDATE 를 보내지 않고 한 번에 바꾼다. 남의 id 는 위에서 걸렀다.
    await this.prisma.$executeRaw`
      UPDATE "Job" AS j SET "sortOrder" = o.position
      FROM unnest(${ids}::int[]) WITH ORDINALITY AS o(id, position)
      WHERE j.id = o.id`;
    return null;
  }

  // 전형 단계·면접 질문·자기소개서·알림은 DB 에서 같이 지워진다.
  async remove(userId: number, jobId: number) {
    const { count } = await this.prisma.job.deleteMany({ where: { id: jobId, userId } });
    if (count === 0) throw notFound('공고를');
    return null;
  }

  async create(
    userId: number,
    job: {
      url: string;
      company: string;
      position: string;
      source: string;
      employmentType: string;
      dueDate: string | null;
    },
  ) {
    try {
      const { id } = await this.prisma.job.create({
        data: {
          ...job,
          userId,
          dueDate: job.dueDate && new Date(job.dueDate),
          // 서류는 결과 대기, 나머지 단계는 아직 없음으로 시작한다.
          stages: {
            create: STAGES.map((stage) => ({
              stage,
              result: stage === 'document' ? 'Pending' : 'None',
            })),
          },
        },
        select: { id: true },
      });
      return { id };
    } catch (error) {
      // (userId, url) unique. 미리보기 뒤에 같은 URL 을 두 번 눌러도 여기서 막힌다.
      if (isPrismaError(error, 'P2002')) {
        throw new ConflictException({ code: 'DUPLICATE_JOB', message: '이미 추가한 공고예요' });
      }
      throw error;
    }
  }
}
