import { Injectable } from '@nestjs/common';
import type { SelectionStage, StageResult } from '@/generated/prisma/client.js';
import { getDday, getStatus } from '@/jobs/utils/job-status.js';
import { PrismaService } from '@/prisma/prisma.service.js';

const TODO_ORDER = ['deadline', 'result', 'retro'] as const;

interface TodoJob {
  dueDate: Date | null;
  appliedDate: Date | null;
  isClosed: boolean;
  retrospect: string;
  stages: { stage: SelectionStage; result: StageResult }[];
}

// 규칙은 docs/api-spec.md 3절. 세 조건이 겹치지 않아 공고 하나에 할 일은 많아야 하나다.
export const getTodo = (
  job: TodoJob,
  now = new Date(),
): { type: (typeof TODO_ORDER)[number]; description: string } | null => {
  const status = getStatus(job);

  if (status === 'final' || status === 'rejected') {
    if (job.retrospect.trim()) return null;
    const result = status === 'final' ? '최종 합격' : '불합격';
    return { type: 'retro', description: `${result} · 회고를 남겨보세요` };
  }

  if (!job.appliedDate) {
    const dday = getDday(job.dueDate, now);
    if (status !== 'planned' || dday === null || dday < 0 || dday > 7) return null;
    return { type: 'deadline', description: `마감 D-${dday} · 아직 지원하지 않았어요` };
  }

  // 지원한 공고는 마감 처리된 뒤에도 결과를 기다리므로 closed 도 포함한다.
  const days = -(getDday(job.appliedDate, now) ?? 0);
  if (days < 14 || !job.stages.some(({ result }) => result === 'Pending')) return null;
  return { type: 'result', description: `지원 후 ${days}일 지남 · 결과를 입력해 주세요` };
};

@Injectable()
export class TodosService {
  constructor(private readonly prisma: PrismaService) {}

  // 마감이 급한 것부터, 그다음 결과 입력, 회고 순서로 준다.
  async findAll(userId: number) {
    const jobs = await this.prisma.job.findMany({
      where: { userId },
      include: { stages: { select: { stage: true, result: true } } },
      orderBy: [{ dueDate: 'asc' }, { id: 'asc' }],
    });
    const now = new Date();

    return jobs
      .flatMap((job) => {
        const todo = getTodo(job, now);
        return todo ? [{ id: job.id, title: `${job.company} · ${job.position}`, ...todo }] : [];
      })
      .sort((a, b) => TODO_ORDER.indexOf(a.type) - TODO_ORDER.indexOf(b.type));
  }
}
