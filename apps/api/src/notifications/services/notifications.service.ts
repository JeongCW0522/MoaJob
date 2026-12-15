import { Injectable } from '@nestjs/common';
import { notFound } from '@/common/utils/validation.js';
import { PrismaService } from '@/prisma/prisma.service.js';

const MESSAGE = {
  deadline: '공고 마감이 하루 남았어요',
  closed: '공고가 마감되었어요',
};

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: number) {
    const notifications = await this.prisma.notification.findMany({
      where: { userId },
      include: { job: { select: { company: true, position: true } } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });

    return notifications.map(({ id, type, jobId, job, readAt, createdAt }) => ({
      id,
      type,
      jobId,
      message: `[${job.company}] ${job.position} ${MESSAGE[type]}`,
      read: readAt !== null,
      createdAt,
    }));
  }

  // 이미 읽은 알림이어도 성공이다.
  async read(userId: number, notificationId: number) {
    const { count } = await this.prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { readAt: new Date() },
    });
    if (count === 0) throw notFound('알림을');
    return null;
  }

  async readAll(userId: number) {
    await this.prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
    return null;
  }
}
