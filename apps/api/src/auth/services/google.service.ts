import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { SocialProfile } from '@/auth/types/social-profile.js';

interface GoogleUser {
  sub: string;
  name?: string;
  email?: string;
  email_verified?: boolean;
}

// KakaoService 와 같은 역할: 구글 로그인 화면 주소를 만들고, 콜백의 code 로 프로필을 받아 온다.
@Injectable()
export class GoogleService {
  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly redirectUri: string;

  constructor(config: ConfigService) {
    this.clientId = config.getOrThrow('GOOGLE_CLIENT_ID');
    this.clientSecret = config.getOrThrow('GOOGLE_CLIENT_SECRET');
    this.redirectUri = `${config.getOrThrow<string>('WEB_URL')}/oauth2/callback/google`;
  }

  getAuthorizeUrl(state: string) {
    const query = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state,
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${query}`;
  }

  async getProfile(code: string): Promise<SocialProfile> {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: this.clientId,
        client_secret: this.clientSecret,
        redirect_uri: this.redirectUri,
        code,
      }),
    });
    if (!tokenRes.ok) {
      throw new Error(`구글 토큰 요청 실패 ${tokenRes.status}: ${await tokenRes.text()}`);
    }
    const { access_token } = (await tokenRes.json()) as { access_token: string };

    const meRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${access_token}` },
    });
    if (!meRes.ok) {
      throw new Error(`구글 사용자 정보 요청 실패 ${meRes.status}: ${await meRes.text()}`);
    }
    const me = (await meRes.json()) as GoogleUser;

    // 인증되지 않은 이메일은 남의 것일 수 있어 받지 않는다.
    if (!me.email || !me.email_verified) {
      throw new Error('구글 계정에 인증된 이메일이 없습니다.');
    }

    return {
      provider: 'google',
      providerId: me.sub,
      name: me.name ?? '',
      email: me.email,
    };
  }
}
