import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

// 모든 에러를 공통 응답 모양으로 바꾼다. 웹은 message 를 토스트로 그대로 보여 준다.
@Catch()
export class CommonExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(CommonExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();

    if (!(exception instanceof HttpException)) {
      // 내부 정보가 새지 않게 원인은 로그에만 남긴다.
      this.logger.error(exception);
      res.status(500).json({
        isSuccess: false,
        code: 'INTERNAL_ERROR',
        message: '잠시 후 다시 시도해주세요',
        data: null,
      });
      return;
    }

    const status = exception.getStatus();
    const body = exception.getResponse() as string | { code?: string; message?: string };
    // code 가 없으면 Nest 가 만든 에러(없는 경로 등)라 message 가 영어다. 사용자가 읽을 문구로 바꾼다.
    const isOurs = typeof body === 'object' && body.code !== undefined;

    res.status(status).json({
      isSuccess: false,
      code: isOurs ? body.code : HttpStatus[status],
      message: isOurs ? body.message : '요청을 처리하지 못했어요',
      data: null,
    });
  }
}
