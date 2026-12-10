import type { INestApplication } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppController } from '../../app.controller.js';
import { AppService } from '../../app.service.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { UsersController } from '../controllers/users.controller.js';
import { UsersService } from '../services/users.service.js';

describe('/me 와 JwtAuthGuard', () => {
  let app: INestApplication<App>;
  let jwt: JwtService;
  const findUnique = vi.fn();
  const deleteMany = vi.fn();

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
        { provide: PrismaService, useValue: { user: { findUnique, deleteMany } } },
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
    });

    const res = await getMe(`Bearer ${jwt.sign({ sub: 7 })}`).expect(200);

    expect(findUnique).toHaveBeenCalledWith({ where: { id: 7 } });
    expect(res.body).toEqual({
      data: {
        name: '김개발',
        email: 'dev@kakao.com',
        provider: 'kakao',
        joinedAt: '2026-03-02',
        jobCount: 0,
        questionCount: 0,
      },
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

  it('DELETE /me 는 토큰의 회원만 지우고 리프레시 토큰 쿠키를 비운다', async () => {
    const res = await request(app.getHttpServer())
      .delete('/me')
      .set('Authorization', `Bearer ${jwt.sign({ sub: 7 })}`)
      .expect(204);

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
