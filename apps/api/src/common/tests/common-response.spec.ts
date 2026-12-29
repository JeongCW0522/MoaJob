import {
  Controller,
  Get,
  type INestApplication,
  NotFoundException,
  Post,
  Res,
} from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import type { Response } from 'express';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { CommonExceptionFilter } from '@/common/filters/common-exception.filter.js';
import { CommonResponseInterceptor } from '@/common/interceptors/common-response.interceptor.js';

@Controller()
class SampleController {
  @Get('value')
  getValue() {
    return { id: 1 };
  }

  @Post('empty')
  empty() {}

  @Get('redirect')
  redirect(@Res() res: Response) {
    res.redirect('/login');
  }

  @Get('not-found')
  notFound() {
    throw new NotFoundException({ code: 'NOT_FOUND', message: '공고를 찾을 수 없어요' });
  }

  @Get('crash')
  crash() {
    throw new Error('DB 비밀번호가 틀렸다');
  }
}

describe('공통 응답', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [SampleController],
      providers: [
        { provide: APP_INTERCEPTOR, useClass: CommonResponseInterceptor },
        { provide: APP_FILTER, useClass: CommonExceptionFilter },
      ],
    }).compile();
    app = module.createNestApplication({ logger: false });
    await app.init();
  });
  afterAll(() => app.close());

  const failure = (code: string, message: string) => ({
    isSuccess: false,
    code,
    message,
    data: null,
  });

  it('성공하면 돌려준 값을 data 에 담고, 없으면 null 이다', async () => {
    const ok = { isSuccess: true, code: 'OK', message: '요청에 성공했어요' };
    const value = await request(app.getHttpServer()).get('/value').expect(200);
    expect(value.body).toEqual({ ...ok, data: { id: 1 } });
    const empty = await request(app.getHttpServer()).post('/empty');
    expect(empty.body).toEqual({ ...ok, data: null });
  });

  it('리다이렉트는 그대로 둔다', async () => {
    await request(app.getHttpServer()).get('/redirect').expect(302).expect('Location', '/login');
  });

  it('우리가 던진 에러는 code 와 message 를 그대로 준다', async () => {
    const res = await request(app.getHttpServer()).get('/not-found').expect(404);
    expect(res.body).toEqual(failure('NOT_FOUND', '공고를 찾을 수 없어요'));
  });

  it('없는 경로도 같은 모양이다', async () => {
    const res = await request(app.getHttpServer()).get('/nowhere').expect(404);
    expect(res.body).toEqual(failure('NOT_FOUND', '요청을 처리하지 못했어요'));
  });

  it('예상하지 못한 에러는 내용을 숨기고 500 을 준다', async () => {
    const res = await request(app.getHttpServer()).get('/crash').expect(500);
    expect(res.body).toEqual(failure('INTERNAL_ERROR', '잠시 후 다시 시도해주세요'));
  });
});
