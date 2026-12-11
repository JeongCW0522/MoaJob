import { createParamDecorator, type ExecutionContext, SetMetadata } from '@nestjs/common';
import type { AuthenticatedRequest } from '@/auth/guards/jwt-auth.guard.js';

export const IS_PUBLIC_KEY = 'isPublic';

/** 로그인 없이 부를 수 있는 컨트롤러·라우트에 붙인다. 붙이지 않으면 모두 액세스 토큰이 필요하다. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

/** JwtAuthGuard 가 토큰에서 꺼내 둔 회원 id. `@Public()` 라우트에서는 쓰지 않는다. */
export const UserId = createParamDecorator(
  (_data: unknown, context: ExecutionContext) =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().userId,
);
