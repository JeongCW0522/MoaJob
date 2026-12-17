import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { toKstDate } from '@/jobs/utils/job-status.js';
import { PrismaService } from '@/prisma/prisma.service.js';

const DAY = 86_400_000;
const KEEP_DAYS = 30;
const timeZone = 'Asia/Seoul';

// 서버가 여러 대 떠 있거나 두 번 돌아도 (jobId, type, dueDate) unique 라 같은 알림은 하나만 생긴다.
@Injectable()
export class NotificationsScheduler {
  private readonly logger = new Logger(NotificationsScheduler.name);

  constructor(private readonly prisma: PrismaService) {}

  // 서버가 꺼져 있던 날의 공고도 다음 실행 때 같이 마감한다.
  @Cron('0 0 * * *', { timeZone })
  async closeJobs() {
    const now = new Date();

    const count = await this.prisma.$transaction(async (tx) => {
      const jobs = await tx.job.updateManyAndReturn({
        where: { isClosed: false, dueDate: { lt: new Date(toKstDate(now)) } },
        data: { isClosed: true },
        select: { id: true, userId: true, dueDate: true, user: { select: { notifyClosed: true } } },
      });
      await tx.notification.createMany({
        data: jobs.flatMap(({ id, userId, dueDate, user }) =>
          dueDate && user.notifyClosed
            ? [{ type: 'closed' as const, jobId: id, userId, dueDate }]
            : [],
        ),
        skipDuplicates: true,
      });
      return jobs.length;
    });

    await this.prisma.notification.deleteMany({
      where: { createdAt: { lt: new Date(now.getTime() - KEEP_DAYS * DAY) } },
    });
    // 쓴 토큰도 만료 전에는 남긴다. 다시 왔을 때 탈취로 알아채야 한다.
    await this.prisma.refreshToken.deleteMany({ where: { expiresAt: { lte: now } } });
    this.logger.log(`공고 ${count}개를 마감 처리했어요`);
  }

  @Cron('0 9 * * *', { timeZone })
  async notifyDeadlines() {
    const dueDate = new Date(Date.parse(toKstDate(new Date())) + DAY);
    const jobs = await this.prisma.job.findMany({
      where: { dueDate, appliedDate: null, isClosed: false, user: { notifyDeadline: true } },
      select: { id: true, userId: true },
    });
    const { count } = await this.prisma.notification.createMany({
      data: jobs.map(({ id, userId }) => ({
        type: 'deadline' as const,
        jobId: id,
        userId,
        dueDate,
      })),
      skipDuplicates: true,
    });
    this.logger.log(`마감 하루 전 알림 ${count}개를 만들었어요`);
  }
}
