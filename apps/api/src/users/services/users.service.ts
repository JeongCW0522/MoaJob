import { Injectable } from '@nestjs/common';
import { unauthorized } from '@/auth/utils/unauthorized.js';
import { PrismaService } from '@/prisma/prisma.service.js';

// sv-SE 는 날짜를 YYYY-MM-DD 로 쓴다. 서버 시간대와 상관없이 한국 날짜로 준다.
const koreanDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' });

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: number) {
    const [user, questionCount] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        include: { _count: { select: { jobs: true } } },
      }),
      this.prisma.bankQuestion.count({ where: { category: { userId } } }),
    ]);
    // 탈퇴한 회원의 액세스 토큰은 만료될 때까지 서명이 유효하다.
    if (!user) throw unauthorized();

    return {
      name: user.name,
      email: user.email,
      provider: user.provider,
      joinedAt: koreanDate.format(user.joinedAt),
      jobCount: user._count.jobs,
      questionCount,
    };
  }

  async getNotificationSettings(userId: number) {
    const settings = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { notifyDeadline: true, notifyClosed: true },
    });
    if (!settings) throw unauthorized();
    return settings;
  }

  // update 는 탈퇴한 회원이면 500 이 되므로 updateMany 를 쓰고, 이어지는 조회에서 401 을 준다.
  async updateNotificationSettings(
    userId: number,
    data: { notifyDeadline?: boolean; notifyClosed?: boolean },
  ) {
    await this.prisma.user.updateMany({ where: { id: userId }, data });
    return this.getNotificationSettings(userId);
  }

  // 회원에 딸린 데이터는 DB 의 onDelete: Cascade 로 함께 지운다. 새 모델도 User 관계에 Cascade 를 건다.
  // delete 는 없는 회원이면 에러라, 다시 눌러도 성공하도록 deleteMany 를 쓴다.
  async deleteAccount(userId: number) {
    await this.prisma.user.deleteMany({ where: { id: userId } });
  }
}
