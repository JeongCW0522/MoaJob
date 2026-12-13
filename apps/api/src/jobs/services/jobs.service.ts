import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '@/generated/prisma/client.js';
import { PrismaService } from '@/prisma/prisma.service.js';

const STAGES = ['document', 'assignment', 'first', 'second', 'final'] as const;

@Injectable()
export class JobsService {
  constructor(private readonly prisma: PrismaService) {}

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
