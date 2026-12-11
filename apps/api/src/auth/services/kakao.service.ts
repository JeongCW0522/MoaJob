import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { SocialProfile } from '@/auth/types/social-profile.js';

interface KakaoUser {
  id: number;
  kakao_account?: {
    email?: string;
    is_email_verified?: boolean;
    profile?: { nickname?: string };
  };
}

// 인가 코드는 서버가 처리한다: 카카오 로그인 화면 주소를 만들고, 콜백의 code 로 프로필을 받아 온다.
@Injectable()
export class KakaoService {
  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly redirectUri: string;

  constructor(config: ConfigService) {
    this.clientId = config.getOrThrow('KAKAO_CLIENT_ID');
    this.clientSecret = config.getOrThrow('KAKAO_CLIENT_SECRET');
    // 웹 주소를 거쳐야 리프레시 쿠키가 웹 주소에 붙는다(docs/api/auth.md).
    this.redirectUri = `${config.getOrThrow<string>('WEB_URL')}/oauth2/callback/kakao`;
  }

  getAuthorizeUrl(state: string) {
    const query = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      state,
    });
    return `https://kauth.kakao.com/oauth/authorize?${query}`;
  }

  async getProfile(code: string): Promise<SocialProfile> {
    const tokenRes = await fetch('https://kauth.kakao.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: this.clientId,
        client_secret: this.clientSecret,
        redirect_uri: this.redirectUri,
        code,
      }),
    });
    if (!tokenRes.ok) {
      throw new Error(`카카오 토큰 요청 실패 ${tokenRes.status}: ${await tokenRes.text()}`);
    }
    const { access_token } = (await tokenRes.json()) as { access_token: string };

    const meRes = await fetch('https://kapi.kakao.com/v2/user/me', {
      headers: { Authorization: `Bearer ${access_token}` },
    });
    if (!meRes.ok) {
      throw new Error(`카카오 사용자 정보 요청 실패 ${meRes.status}: ${await meRes.text()}`);
    }
    const me = (await meRes.json()) as KakaoUser;

    const account = me.kakao_account;
    // 인증되지 않은 이메일은 남의 것일 수 있어 받지 않는다.
    if (!account?.email || !account.is_email_verified) {
      throw new Error('카카오 계정에 인증된 이메일이 없습니다.');
    }

    return {
      provider: 'kakao',
      providerId: String(me.id),
      name: account.profile?.nickname ?? '',
      email: account.email,
    };
  }
}
