import { randomBytes } from 'node:crypto';
import {
  Controller,
  Get,
  HttpCode,
  Logger,
  NotFoundException,
  Param,
  Post,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Request, Response } from 'express';
import { Public } from '../decorators/auth.decorators.js';
import { AuthService, REFRESH_TOKEN_TTL_MS } from '../services/auth.service.js';
import { GoogleService } from '../services/google.service.js';
import { KakaoService } from '../services/kakao.service.js';

const STATE_COOKIE = 'oauth_state';
const REFRESH_COOKIE = 'refresh_token';

// 브라우저는 웹 주소의 /api/auth/* 로 부르므로 Path 도 그 경로다(docs/api/README.md 토큰 보관).
const refreshCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  path: '/api/auth',
};

const stateCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  path: '/oauth2',
};

// 로그인 전이거나 액세스 토큰이 만료됐을 때 부르는 API 라 모두 공개다.
@Public()
@Controller()
export class AuthController {
  private readonly logger = new Logger(AuthController.name);
  private readonly webUrl: string;

  constructor(
    private readonly auth: AuthService,
    private readonly kakao: KakaoService,
    private readonly google: GoogleService,
    config: ConfigService,
  ) {
    this.webUrl = config.getOrThrow('WEB_URL');
  }

  private getSocialService(provider: string) {
    if (provider === 'kakao') return this.kakao;
    if (provider === 'google') return this.google;
    throw new NotFoundException({ code: 'NOT_FOUND', message: '지원하지 않는 로그인 방식이에요' });
  }

  @Get('oauth2/authorization/:provider')
  startLogin(@Param('provider') provider: string, @Res() res: Response) {
    const social = this.getSocialService(provider);
    // 콜백에서 같은 값인지 확인해, 남이 만든 로그인 콜백을 붙여 넣는 공격(CSRF)을 막는다.
    const state = randomBytes(16).toString('base64url');
    res.cookie(STATE_COOKIE, state, { ...stateCookieOptions, maxAge: 10 * 60 * 1000 });
    res.redirect(social.getAuthorizeUrl(state));
  }

  @Get('oauth2/callback/:provider')
  async handleCallback(
    @Param('provider') provider: string,
    @Query('code') code: string | undefined,
    @Query('state') state: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const social = this.getSocialService(provider);
    const savedState = req.cookies[STATE_COOKIE] as string | undefined;
    res.clearCookie(STATE_COOKIE, stateCookieOptions);

    if (!code || !state || state !== savedState) {
      return res.redirect(`${this.webUrl}/login?error=oauth`);
    }

    try {
      const profile = await social.getProfile(code);
      const refreshToken = await this.auth.login(profile);
      res.cookie(REFRESH_COOKIE, refreshToken, {
        ...refreshCookieOptions,
        maxAge: REFRESH_TOKEN_TTL_MS,
      });
      res.redirect(`${this.webUrl}/login/callback`);
    } catch (error) {
      this.logger.error(error);
      res.redirect(`${this.webUrl}/login?error=oauth`);
    }
  }

  @Post('auth/refresh')
  @HttpCode(200)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const { accessToken, refreshToken } = await this.auth.refresh(
      req.cookies[REFRESH_COOKIE] as string | undefined,
    );
    res.cookie(REFRESH_COOKIE, refreshToken, {
      ...refreshCookieOptions,
      maxAge: REFRESH_TOKEN_TTL_MS,
    });
    return { data: { accessToken } };
  }

  @Post('auth/logout')
  @HttpCode(204)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(req.cookies[REFRESH_COOKIE] as string | undefined);
    res.clearCookie(REFRESH_COOKIE, refreshCookieOptions);
  }
}
