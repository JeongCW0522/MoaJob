import { createHash, randomBytes } from 'node:crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import type { SocialProfile } from './social-profile.js';

export const REFRESH_TOKEN_TTL_MS = 14 * 24 * 60 * 60 * 1000;

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

const unauthorized = () =>
  new UnauthorizedException({ code: 'UNAUTHORIZED', message: '다시 로그인해주세요' });

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  /** 소셜 계정으로 회원을 찾거나 만들고, 새 리프레시 토큰을 돌려준다. */
  async login(profile: SocialProfile) {
    const { provider, providerId } = profile;
    const user = await this.prisma.user.upsert({
      where: { provider_providerId: { provider, providerId } },
      create: profile,
      update: {},
    });
    return this.createRefreshToken(user.id);
  }

  /** 리프레시 토큰을 한 번 쓰고 새로 바꾼다(rotation). 이미 쓴 토큰이 오면 그 사용자의 토큰을 모두 지운다. */
  async refresh(token: string | undefined) {
    if (!token) throw unauthorized();

    const saved = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(token) },
    });
    if (!saved || saved.expiresAt <= new Date()) throw unauthorized();

    // usedAt 이 비어 있을 때만 표시해, 같은 토큰으로 동시에 와도 한 번만 통과시킨다.
    const { count } = await this.prisma.refreshToken.updateMany({
      where: { id: saved.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (count === 0) {
      await this.prisma.refreshToken.deleteMany({ where: { userId: saved.userId } });
      throw unauthorized();
    }

    return {
      accessToken: await this.jwt.signAsync({ sub: saved.userId }),
      refreshToken: await this.createRefreshToken(saved.userId),
    };
  }

  async logout(token: string | undefined) {
    if (!token) return;
    await this.prisma.refreshToken.deleteMany({ where: { tokenHash: hashToken(token) } });
  }

  // shortcut: 쓴 토큰·만료된 토큰 행이 쌓인다. 행이 많아지면 notifications 크론에서 지운다.
  private async createRefreshToken(userId: number) {
    const token = randomBytes(32).toString('base64url');
    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
      },
    });
    return token;
  }
}
