import type { CookieOptions } from 'express';

export const REFRESH_COOKIE = 'refresh_token';

// 브라우저는 웹 주소의 /api/auth/* 로 부르므로 Path 도 그 경로다(docs/api/README.md 토큰 보관).
export const refreshCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  path: '/api/auth',
};
