import { UnauthorizedException } from '@nestjs/common';

export const unauthorized = () =>
  new UnauthorizedException({ code: 'UNAUTHORIZED', message: '다시 로그인해주세요' });
