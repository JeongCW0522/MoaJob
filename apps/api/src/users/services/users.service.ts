import { Injectable } from '@nestjs/common';
import { unauthorized } from '../../auth/utils/unauthorized.js';
import { PrismaService } from '../../prisma/prisma.service.js';

// sv-SE 는 날짜를 YYYY-MM-DD 로 쓴다. 서버 시간대와 상관없이 한국 날짜로 준다.
const koreanDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' });

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    // 탈퇴한 회원의 액세스 토큰은 만료될 때까지 서명이 유효하다.
    if (!user) throw unauthorized();

    return {
      name: user.name,
      email: user.email,
      provider: user.provider,
      joinedAt: koreanDate.format(user.joinedAt),
      // shortcut: Job·BankQuestion 모델이 없어 항상 0 이다, jobs·bank 모듈을 만들 때 실제 개수로 바꾼다.
      jobCount: 0,
      questionCount: 0,
    };
  }
}
