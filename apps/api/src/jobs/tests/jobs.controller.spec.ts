import type { INestApplication } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard.js';
import { Prisma } from '@/generated/prisma/client.js';
import { JobsController } from '@/jobs/controllers/jobs.controller.js';
import { JobsService } from '@/jobs/services/jobs.service.js';
import { PrismaService } from '@/prisma/prisma.service.js';

describe('/jobs', () => {
  let app: INestApplication<App>;
  let jwt: JwtService;
  const create = vi.fn();
  const findMany = vi.fn();
  const deleteMany = vi.fn();
  const findFirst = vi.fn();
  const update = vi.fn();
  const executeRaw = vi.fn();

  const body = {
    url: 'https://www.wanted.co.kr/wd/231544',
    company: '토스',
    position: 'Frontend Developer',
    source: '원티드',
    employmentType: '정규직',
    dueDate: '2026-12-10',
  };
  const postJob = (send: object) =>
    request(app.getHttpServer())
      .post('/jobs')
      .set('Authorization', `Bearer ${jwt.sign({ sub: 7 })}`)
      .send(send);

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [JwtModule.register({ secret: 'test-secret' })],
      controllers: [JobsController],
      providers: [
        JobsService,
        {
          provide: PrismaService,
          // vi.fn 이 reject 하면 Vitest 가 잡아도 테스트를 실패로 보므로, Error 를 돌려받으면 여기서 던진다.
          useValue: {
            $executeRaw: executeRaw,
            job: {
              findMany: (args: unknown) => findMany(args),
              deleteMany: (args: unknown) => deleteMany(args),
              findFirst: (args: unknown) => findFirst(args),
              update: (args: unknown) => update(args),
              create: async (args: unknown) => {
                const result: unknown = create(args);
                if (result instanceof Error) throw result;
                return result;
              },
            },
          },
        },
        { provide: APP_GUARD, useClass: JwtAuthGuard },
      ],
    }).compile();

    app = module.createNestApplication();
    jwt = module.get(JwtService);
    await app.init();
  });

  beforeEach(() => {
    create.mockReset();
    findMany.mockReset();
    deleteMany.mockReset();
    findFirst.mockReset();
    update.mockReset();
    executeRaw.mockReset();
  });
  afterAll(() => app.close());

  it('토큰의 회원으로 공고와 5단계 전형을 만들고 id 를 준다', async () => {
    create.mockReturnValue({ id: 11 });

    const res = await postJob({ ...body, company: '  토스 ', isClosed: true }).expect(201);

    expect(res.body).toEqual({ id: 11 });
    expect(create).toHaveBeenCalledExactlyOnceWith({
      data: {
        ...body,
        userId: 7,
        dueDate: new Date('2026-12-10'),
        stages: {
          create: [
            { stage: 'document', result: 'Pending' },
            { stage: 'assignment', result: 'None' },
            { stage: 'first', result: 'None' },
            { stage: 'second', result: 'None' },
            { stage: 'final', result: 'None' },
          ],
        },
      },
      select: { id: true },
    });
  });

  it('상시 채용은 마감일을 null 로 넣는다', async () => {
    create.mockReturnValue({ id: 12 });
    await postJob({ ...body, dueDate: null }).expect(201);
    expect(create.mock.calls[0][0].data).toMatchObject({ dueDate: null });
  });

  it('필수 값이 없거나 형식이 틀리면 400 이고 만들지 않는다', async () => {
    for (const wrong of [
      { url: 'wanted' },
      { company: ' ' },
      { position: undefined },
      { source: 1 },
      { employmentType: '' },
      { employmentType: null },
      { employmentType: undefined },
      { dueDate: '2026-02-30' },
      { dueDate: '2026-13-01' },
      { dueDate: '12.10' },
    ]) {
      const res = await postJob({ ...body, ...wrong }).expect(400);
      expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' });
    }
    expect(create).not.toHaveBeenCalled();
  });

  it('같은 URL 을 이미 등록했으면 409 DUPLICATE_JOB', async () => {
    const duplicate = new Prisma.PrismaClientKnownRequestError('unique', {
      code: 'P2002',
      clientVersion: 'test',
    });
    create.mockReturnValue(duplicate);
    const res = await postJob(body).expect(409);
    expect(res.body).toEqual({ code: 'DUPLICATE_JOB', message: '이미 추가한 공고예요' });
  });

  it('토큰이 없으면 401', async () => {
    await request(app.getHttpServer()).post('/jobs').send(body).expect(401);
    expect(create).not.toHaveBeenCalled();
  });

  describe('GET /jobs', () => {
    const getJobs = (query = '') =>
      request(app.getHttpServer())
        .get(`/jobs${query}`)
        .set('Authorization', `Bearer ${jwt.sign({ sub: 7 })}`);

    const row = (id: number, patch: object) => ({
      id,
      company: '토스',
      position: 'Frontend',
      source: '원티드',
      employmentType: '정규직',
      url: `https://www.wanted.co.kr/wd/${id}`,
      dueDate: null,
      appliedDate: null,
      isClosed: false,
      createdAt: new Date('2026-11-23T16:00:00Z'),
      stages: [],
      ...patch,
    });

    it('웹의 Job 모양으로 계산한 status 와 날짜를 준다', async () => {
      findMany.mockReturnValue([
        row(2, {
          appliedDate: new Date('2026-11-26'),
          stages: [{ stage: 'document', result: 'Pass' }],
        }),
        row(1, {}),
      ]);

      const res = await getJobs().expect(200);

      expect(res.body[0]).toEqual({
        id: 2,
        company: '토스',
        position: 'Frontend',
        source: '원티드',
        employmentType: '정규직',
        dueDate: null,
        dday: null,
        status: 'document',
        isClosed: false,
        url: 'https://www.wanted.co.kr/wd/2',
        // UTC 11-23 16:00 은 한국 11-24 01:00 이다.
        createdAt: '2026-11-24',
        appliedDate: '2026-11-26',
      });
      expect(res.body[1]).toMatchObject({ id: 1, status: 'planned' });
      expect(findMany.mock.calls[0][0]).toMatchObject({ where: { userId: 7 } });
    });

    it('필터는 계산한 status 로 거르고, 검색어는 회사명·포지션으로 DB 에서 거른다', async () => {
      findMany.mockReturnValue([
        row(3, { stages: [{ stage: 'first', result: 'Fail' }] }),
        row(4, { isClosed: true }),
      ]);

      const res = await getJobs('?filter=rejected&q=%20토스%20').expect(200);

      expect(res.body.map((job: { id: number }) => job.id)).toEqual([3]);
      expect(findMany.mock.calls[0][0].where.OR).toEqual([
        { company: { contains: '토스', mode: 'insensitive' } },
        { position: { contains: '토스', mode: 'insensitive' } },
      ]);
    });

    it('closed 필터는 지원하지 않고 마감된 공고만 준다', async () => {
      findMany.mockReturnValue([
        row(5, { isClosed: true, appliedDate: new Date('2026-11-26') }),
        row(6, { isClosed: true }),
        row(7, {}),
      ]);

      const res = await getJobs('?filter=closed').expect(200);

      expect(res.body.map((job: { id: number }) => job.id)).toEqual([6]);
    });

    it('모르는 필터는 400', async () => {
      const res = await getJobs('?filter=passing').expect(400);
      expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' });
      expect(findMany).not.toHaveBeenCalled();
    });
  });

  it('PUT /jobs/order 는 내 공고 전체를 보낼 때만 순서를 바꾼다', async () => {
    findMany.mockReturnValue([{ id: 1 }, { id: 2 }]);
    const putOrder = (ids: unknown) =>
      request(app.getHttpServer())
        .put('/jobs/order')
        .set('Authorization', `Bearer ${jwt.sign({ sub: 7 })}`)
        .send({ ids });

    for (const ids of [undefined, [1], [1, 1], [1, 3], [1, 2, 3]]) {
      await putOrder(ids).expect(400);
    }
    expect(executeRaw).not.toHaveBeenCalled();

    await putOrder([2, 1]).expect(200);
    expect(findMany.mock.calls[0][0]).toMatchObject({ where: { userId: 7 } });
    expect(executeRaw).toHaveBeenCalledOnce();
  });

  describe('DELETE /jobs/:jobId', () => {
    const deleteJob = (id: string) =>
      request(app.getHttpServer())
        .delete(`/jobs/${id}`)
        .set('Authorization', `Bearer ${jwt.sign({ sub: 7 })}`);

    it('토큰의 회원 공고만 지우고 data 는 null 이다', async () => {
      deleteMany.mockReturnValue({ count: 1 });
      const res = await deleteJob('11').expect(200);
      expect(res.body).toEqual({});
      expect(deleteMany).toHaveBeenCalledExactlyOnceWith({ where: { id: 11, userId: 7 } });
    });

    it('없거나 남의 공고, 숫자가 아닌 id 는 404 NOT_FOUND', async () => {
      deleteMany.mockReturnValue({ count: 0 });
      for (const id of ['11', 'abc', '1e3']) {
        const res = await deleteJob(id).expect(404);
        expect(res.body).toEqual({ code: 'NOT_FOUND', message: '공고를 찾을 수 없어요' });
      }
    });
  });

  describe('GET /jobs/:jobId', () => {
    const getJob = (id: string) =>
      request(app.getHttpServer())
        .get(`/jobs/${id}`)
        .set('Authorization', `Bearer ${jwt.sign({ sub: 7 })}`);

    it('토큰의 회원 공고를 웹의 JobDetail 모양으로 주고, 전형 단계는 단계별 객체로 준다', async () => {
      findFirst.mockReturnValue({
        id: 11,
        url: 'https://www.wanted.co.kr/wd/231544',
        company: '토스',
        position: 'Frontend',
        source: '원티드',
        employmentType: '정규직',
        dueDate: new Date('2026-12-10'),
        appliedDate: null,
        isClosed: false,
        retrospect: '',
        createdAt: new Date('2026-11-24T00:00:00Z'),
        updatedAt: new Date('2026-12-07T00:30:00Z'),
        userId: 7,
        stages: [
          { stage: 'document', result: 'Pass' },
          { stage: 'assignment', result: 'Pending' },
          { stage: 'first', result: 'None' },
          { stage: 'second', result: 'None' },
          { stage: 'final', result: 'None' },
        ],
      });

      const res = await getJob('11').expect(200);

      expect(res.body).toEqual({
        id: 11,
        url: 'https://www.wanted.co.kr/wd/231544',
        company: '토스',
        position: 'Frontend',
        source: '원티드',
        employmentType: '정규직',
        dueDate: '2026-12-10',
        appliedDate: null,
        isClosed: false,
        stages: {
          document: 'Pass',
          assignment: 'Pending',
          first: 'None',
          second: 'None',
          final: 'None',
        },
        retrospect: '',
        updatedAt: '2026-12-07T00:30:00.000Z',
      });
      expect(findFirst.mock.calls[0][0]).toMatchObject({ where: { id: 11, userId: 7 } });
    });

    it('없거나 남의 공고, 숫자가 아닌 id 는 404 NOT_FOUND', async () => {
      findFirst.mockReturnValue(null);
      for (const id of ['11', 'abc']) {
        const res = await getJob(id).expect(404);
        expect(res.body).toEqual({ code: 'NOT_FOUND', message: '공고를 찾을 수 없어요' });
      }
    });
  });

  it('GET /jobs/questions 는 공고 상세로 읽지 않는다', async () => {
    findMany.mockReturnValue([]);
    await request(app.getHttpServer())
      .get('/jobs/questions')
      .set('Authorization', `Bearer ${jwt.sign({ sub: 7 })}`)
      .expect(200, []);
    expect(findFirst).not.toHaveBeenCalled();
  });

  describe('공고 수정', () => {
    const send = (method: 'patch' | 'put', path: string, data: object) =>
      request(app.getHttpServer())
        [method](`/jobs/11${path}`)
        .set('Authorization', `Bearer ${jwt.sign({ sub: 7 })}`)
        .send(data);

    beforeEach(() => update.mockReturnValue({ id: 11, stages: [] }));

    it('보낸 필드만 바꾸고 url 은 무시한다', async () => {
      const patch = { company: ' 토스 ', dueDate: null, appliedDate: '2026-11-26' };
      await send('patch', '', { ...patch, url: 'https://x.com' }).expect(200);
      expect(update.mock.calls[0][0]).toMatchObject({ where: { id: 11, userId: 7 } });
      expect(update.mock.calls[0][0].data).toEqual({
        company: '토스',
        dueDate: null,
        appliedDate: new Date('2026-11-26'),
      });
    });

    it('보낸 단계만 바꾼다', async () => {
      await send('patch', '/stages', { assignment: 'Pass' }).expect(200);
      expect(update.mock.calls[0][0].data.stages.update).toEqual([
        {
          where: { jobId_stage: { jobId: 11, stage: 'assignment' } },
          data: { result: 'Pass' },
        },
      ]);
    });

    it('값이 틀리면 400 이고 바꾸지 않는다', async () => {
      await send('patch', '', { company: ' ' }).expect(400);
      await send('patch', '', { appliedDate: '2026-02-30' }).expect(400);
      await send('patch', '', { isClosed: 'true' }).expect(400);
      await send('patch', '/stages', { first: 'toString' }).expect(400);
      await send('put', '/retrospect', {}).expect(400);
      expect(update).not.toHaveBeenCalled();
    });
  });
});
