import { Injectable } from '@nestjs/common';
import { invalid, isPrismaError, notFound } from '@/common/utils/validation.js';
import { getDday, getStatus } from '@/jobs/utils/job-status.js';
import { PrismaService } from '@/prisma/prisma.service.js';

const select = { id: true, question: true, answer: true } as const;

interface CoverLetterInput {
  question: string;
  answer: string;
}

@Injectable()
export class CoverLettersService {
  constructor(private readonly prisma: PrismaService) {}

  // 등록한 공고를 모두 준다. 화면은 isAdded 인 공고만 목록에 두고, 지원 전인 공고는 직접 빼고 다시 넣게 한다.
  async findJobs(userId: number) {
    const jobs = await this.prisma.job.findMany({
      where: { userId },
      select: {
        id: true,
        company: true,
        position: true,
        dueDate: true,
        appliedDate: true,
        isClosed: true,
        isCoverLetterAdded: true,
        stages: { select: { stage: true, result: true } },
        _count: { select: { coverLetters: true } },
      },
      orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }],
    });

    const now = new Date();
    return jobs.map((job) => {
      const status = getStatus(job);
      return {
        jobId: job.id,
        company: job.company,
        position: job.position,
        dday: getDday(job.dueDate, now),
        status,
        questionCount: job._count.coverLetters,
        // 지원한 공고는 뺄 수 없다.
        isAdded: job.isCoverLetterAdded || (status !== 'planned' && status !== 'closed'),
      };
    });
  }

  // 목록에서 빼도 문항은 지우지 않는다. 다시 넣으면 그대로 보인다.
  async updateJobs(userId: number, addedIds: number[], removedIds: number[]) {
    const ids = [...addedIds, ...removedIds];
    const count = await this.prisma.job.count({ where: { id: { in: ids }, userId } });
    if (count !== ids.length) throw notFound('공고를');
    // updateMany 는 updatedAt 도 바꿔서 공고 상세의 "자동 저장됨" 시각이 달라진다.
    await this.prisma.$executeRaw`
      UPDATE "Job" SET "isCoverLetterAdded" = (id = ANY(${addedIds}::int[]))
      WHERE id = ANY(${ids}::int[]) AND "userId" = ${userId}`;
    return null;
  }

  async findAll(userId: number, jobId: number) {
    await this.checkJob(userId, jobId);
    return this.prisma.coverLetter.findMany({
      where: { jobId },
      select,
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
  }

  // 지원서 순서대로 옮겨 적으므로 목록 맨 아래에 넣는다.
  async create(userId: number, jobId: number, coverLetter: CoverLetterInput) {
    await this.checkJob(userId, jobId);
    const { _max } = await this.prisma.coverLetter.aggregate({
      where: { jobId },
      _max: { sortOrder: true },
    });
    return this.prisma.coverLetter.create({
      data: { ...coverLetter, jobId, sortOrder: (_max.sortOrder ?? 0) + 1 },
      select,
    });
  }

  async update(
    userId: number,
    jobId: number,
    coverLetterId: number,
    data: Partial<CoverLetterInput>,
  ) {
    try {
      return await this.prisma.coverLetter.update({
        where: { id: coverLetterId, jobId, job: { userId } },
        data,
        select,
      });
    } catch (error) {
      if (isPrismaError(error, 'P2025')) throw notFound('문항을');
      throw error;
    }
  }

  async remove(userId: number, jobId: number, coverLetterId: number) {
    const { count } = await this.prisma.coverLetter.deleteMany({
      where: { id: coverLetterId, jobId, job: { userId } },
    });
    if (count === 0) throw notFound('문항을');
    return null;
  }

  async updateOrder(userId: number, jobId: number, ids: number[]) {
    await this.checkJob(userId, jobId);
    const coverLetters = await this.prisma.coverLetter.findMany({
      where: { jobId },
      select: { id: true },
    });
    const owned = new Set(coverLetters.map(({ id }) => id));
    if (owned.size !== ids.length || !ids.every((id) => owned.has(id))) {
      throw invalid('문항 순서를');
    }
    // 문항마다 UPDATE 를 보내지 않고 한 번에 바꾼다. 남의 id 는 위에서 걸렀다.
    await this.prisma.$executeRaw`
      UPDATE "CoverLetter" AS c SET "sortOrder" = o.position
      FROM unnest(${ids}::int[]) WITH ORDINALITY AS o(id, position)
      WHERE c.id = o.id`;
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
}
