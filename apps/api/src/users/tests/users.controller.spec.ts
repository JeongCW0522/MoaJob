import type { INestApplication } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppController } from '@/app.controller.js';
import { AppService } from '@/app.service.js';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard.js';
import { PrismaService } from '@/prisma/prisma.service.js';
import { UsersController } from '@/users/controllers/users.controller.js';
import { UsersService } from '@/users/services/users.service.js';

describe('/me 와 JwtAuthGuard', () => {
  let app: INestApplication<App>;
  let jwt: JwtService;
  const findUnique = vi.fn();
  const deleteMany = vi.fn();
  const updateMany = vi.fn();
  const count = vi.fn();

  const getMe = (authorization?: string) => {
    const req = request(app.getHttpServer()).get('/me');
    return authorization ? req.set('Authorization', authorization) : req;
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [JwtModule.register({ secret: 'test-secret', signOptions: { expiresIn: '15m' } })],
      controllers: [AppController, UsersController],
      providers: [
        AppService,
        UsersService,
        {
          provide: PrismaService,
          useValue: { user: { findUnique, deleteMany, updateMany }, bankQuestion: { count } },
        },
        { provide: APP_GUARD, useClass: JwtAuthGuard },
      ],
    }).compile();

    app = module.createNestApplication();
    jwt = module.get(JwtService);
    await app.init();
  });

  beforeEach(() => {
    findUnique.mockReset();
    deleteMany.mockReset();
    updateMany.mockReset();
  });
  afterAll(() => app.close());

  it('토큰의 회원 정보를 주고 가입일은 한국 날짜로 쓴다', async () => {
    findUnique.mockResolvedValue({
      id: 7,
      name: '김개발',
      email: 'dev@kakao.com',
      provider: 'kakao',
      providerId: '123',
      joinedAt: new Date('2026-03-01T16:00:00Z'),
      _count: { jobs: 3 },
    });
    count.mockResolvedValue(12);

    const res = await getMe(`Bearer ${jwt.sign({ sub: 7 })}`).expect(200);

    expect(findUnique.mock.calls[0][0]).toMatchObject({ where: { id: 7 } });
    expect(count).toHaveBeenCalledWith({ where: { category: { userId: 7 } } });
    expect(res.body).toEqual({
      name: '김개발',
      email: 'dev@kakao.com',
      provider: 'kakao',
      joinedAt: '2026-03-02',
      jobCount: 3,
      questionCount: 12,
    });
  });

  it('토큰이 없거나, 위조됐거나, 만료됐으면 DB 를 보지 않고 401', async () => {
    const forged = new JwtService({ secret: 'other-secret' }).sign({ sub: 7 });
    const expired = jwt.sign({ sub: 7 }, { expiresIn: -1 });

    for (const header of [undefined, 'Basic abc', `Bearer ${forged}`, `Bearer ${expired}`]) {
      const res = await getMe(header).expect(401);
      expect(res.body).toEqual({ code: 'UNAUTHORIZED', message: '다시 로그인해주세요' });
    }
    expect(findUnique).not.toHaveBeenCalled();
  });

  it('탈퇴해서 없는 회원이면 401', async () => {
    findUnique.mockResolvedValue(null);
    await getMe(`Bearer ${jwt.sign({ sub: 7 })}`).expect(401);
  });

  describe('/me/notification-settings', () => {
    const url = '/me/notification-settings';
    const patchSettings = (body?: object) =>
      request(app.getHttpServer())
        .patch(url)
        .set('Authorization', `Bearer ${jwt.sign({ sub: 7 })}`)
        .send(body);

    it('GET 은 토큰의 회원 설정을 준다', async () => {
      const settings = { notifyDeadline: true, notifyClosed: false };
      findUnique.mockResolvedValue(settings);

      const res = await request(app.getHttpServer())
        .get(url)
        .set('Authorization', `Bearer ${jwt.sign({ sub: 7 })}`)
        .expect(200);

      expect(res.body).toEqual(settings);
      expect(findUnique).toHaveBeenCalledWith({
        where: { id: 7 },
        select: { notifyDeadline: true, notifyClosed: true },
      });
    });

    it('PATCH 는 보낸 설정만 바꾸고 바뀐 뒤의 전체 설정을 준다', async () => {
      const settings = { notifyDeadline: false, notifyClosed: true };
      findUnique.mockResolvedValue(settings);

      // 설정이 아닌 필드는 DB 로 넘기지 않는다.
      const res = await patchSettings({ notifyDeadline: false, email: 'x@x.com' }).expect(200);

      expect(res.body).toEqual(settings);
      expect(updateMany).toHaveBeenCalledExactlyOnceWith({
        where: { id: 7 },
        data: { notifyDeadline: false },
      });
    });

    it('PATCH 는 값이 boolean 이 아니면 400 이고 아무것도 바꾸지 않는다', async () => {
      for (const body of [{ notifyDeadline: 'false' }, { notifyClosed: null }]) {
        const res = await patchSettings(body).expect(400);
        expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' });
      }
      expect(updateMany).not.toHaveBeenCalled();
    });

    it('PATCH 는 본문이 없으면 지금 설정을 그대로 준다', async () => {
      const settings = { notifyDeadline: true, notifyClosed: true };
      findUnique.mockResolvedValue(settings);
      const res = await patchSettings().expect(200);
      expect(res.body).toEqual(settings);
    });

    it('탈퇴해서 없는 회원이면 401', async () => {
      findUnique.mockResolvedValue(null);
      await patchSettings({ notifyClosed: false }).expect(401);
    });
  });

  it('DELETE /me 는 토큰의 회원만 지우고 리프레시 토큰 쿠키를 비운다', async () => {
    const res = await request(app.getHttpServer())
      .delete('/me')
      .set('Authorization', `Bearer ${jwt.sign({ sub: 7 })}`)
      .expect(200);

    expect(deleteMany).toHaveBeenCalledExactlyOnceWith({ where: { id: 7 } });
    expect(res.headers['set-cookie']?.[0]).toMatch(
      /^refresh_token=; Path=\/api\/auth; Expires=Thu, 01 Jan 1970/,
    );
  });

  it('DELETE /me 는 토큰이 없으면 401 이고 아무것도 지우지 않는다', async () => {
    await request(app.getHttpServer()).delete('/me').expect(401);
    expect(deleteMany).not.toHaveBeenCalled();
  });

  it('@Public() 라우트는 토큰 없이 통과한다', async () => {
    await request(app.getHttpServer()).get('/').expect(200);
  });
});
