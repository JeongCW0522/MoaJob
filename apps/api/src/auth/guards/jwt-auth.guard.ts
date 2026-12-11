import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { IS_PUBLIC_KEY } from '@/auth/decorators/auth.decorators.js';
import { unauthorized } from '@/auth/utils/unauthorized.js';

export type AuthenticatedRequest = Request & { userId: number };

// 전역 가드라 새 API 는 기본으로 보호된다. 공개할 것만 @Public() 을 붙인다.
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) throw unauthorized();

    try {
      const { sub } = await this.jwt.verifyAsync<{ sub: number }>(token);
      request.userId = sub;
    } catch {
      throw unauthorized();
    }
    return true;
  }
}
