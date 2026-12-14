import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@/generated/prisma/client.js';
import {
  getDday,
  getStatus,
  type JobStatus,
  toDateString,
  toKstDate,
} from '@/jobs/utils/job-status.js';
import { PrismaService } from '@/prisma/prisma.service.js';

const STAGES = ['document', 'assignment', 'first', 'second', 'final'] as const;

export const JOB_FILTERS = ['all', 'passed', 'rejected', 'closed'] as const;
export type JobFilter = (typeof JOB_FILTERS)[number];

const FILTER_STATUS: Record<Exclude<JobFilter, 'all'>, JobStatus> = {
  passed: 'final',
  rejected: 'rejected',
  closed: 'closed',
};

const notFound = () =>
  new NotFoundException({ code: 'NOT_FOUND', message: '공고를 찾을 수 없어요' });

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
      include: { stages: { select: { stage: true, result: true } } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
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
      include: { stages: { select: { stage: true, result: true } } },
    });
    if (!job) throw notFound();

    return {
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
    };
  }

  // 전형 단계는 DB 에서 같이 지워진다.
  async remove(userId: number, jobId: number) {
    const { count } = await this.prisma.job.deleteMany({ where: { id: jobId, userId } });
    if (count === 0) throw notFound();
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
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException({ code: 'DUPLICATE_JOB', message: '이미 추가한 공고예요' });
      }
      throw error;
    }
  }
}
