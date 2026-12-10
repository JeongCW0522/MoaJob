import { createHash } from 'node:crypto';
import { UnauthorizedException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { AuthService } from '../services/auth.service.js';

const hash = (token: string) => createHash('sha256').update(token).digest('hex');

const createPrisma = () => ({
  user: { upsert: vi.fn().mockResolvedValue({ id: 1 }) },
  refreshToken: {
    findUnique: vi.fn(),
    updateMany: vi.fn(),
    deleteMany: vi.fn(),
    create: vi.fn(),
  },
});

describe('AuthService', () => {
  let prisma: ReturnType<typeof createPrisma>;
  let service: AuthService;

  beforeEach(() => {
    prisma = createPrisma();
    const jwt = { signAsync: vi.fn().mockResolvedValue('access') } as unknown as JwtService;
    service = new AuthService(prisma as unknown as PrismaService, jwt);
  });

  it('login 은 원문 대신 해시를 저장하고 원문 토큰을 돌려준다', async () => {
    const token = await service.login({
      provider: 'kakao',
      providerId: '123',
      name: '김개발',
      email: 'dev@kakao.com',
    });

    const saved = prisma.refreshToken.create.mock.calls[0][0].data;
    expect(saved.tokenHash).toBe(hash(token));
    expect(saved.userId).toBe(1);
  });

  it('refresh 는 토큰을 쓴 것으로 표시하고 새 토큰을 준다', async () => {
    prisma.refreshToken.findUnique.mockResolvedValue({
      id: 7,
      userId: 1,
      expiresAt: new Date(Date.now() + 60_000),
    });
    prisma.refreshToken.updateMany.mockResolvedValue({ count: 1 });

    const result = await service.refresh('old');

    expect(prisma.refreshToken.findUnique).toHaveBeenCalledWith({
      where: { tokenHash: hash('old') },
    });
    expect(result.accessToken).toBe('access');
    expect(result.refreshToken).not.toBe('old');
    expect(prisma.refreshToken.deleteMany).not.toHaveBeenCalled();
  });

  it('이미 쓴 토큰이 다시 오면 그 사용자의 토큰을 모두 지우고 401', async () => {
    prisma.refreshToken.findUnique.mockResolvedValue({
      id: 7,
      userId: 1,
      expiresAt: new Date(Date.now() + 60_000),
    });
    prisma.refreshToken.updateMany.mockResolvedValue({ count: 0 });

    await expect(service.refresh('reused')).rejects.toThrow(UnauthorizedException);
    expect(prisma.refreshToken.deleteMany).toHaveBeenCalledWith({ where: { userId: 1 } });
  });

  it('토큰이 없거나 만료됐으면 401', async () => {
    await expect(service.refresh(undefined)).rejects.toThrow(UnauthorizedException);

    prisma.refreshToken.findUnique.mockResolvedValue({
      id: 7,
      userId: 1,
      expiresAt: new Date(Date.now() - 1),
    });
    await expect(service.refresh('expired')).rejects.toThrow(UnauthorizedException);
    expect(prisma.refreshToken.updateMany).not.toHaveBeenCalled();
  });
});
