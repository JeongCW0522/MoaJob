import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PolicyAgreeContainer } from '@/features/login/components/PolicyAgreeContainer';
import { SocialLoginButton } from '@/features/login/components/SocialLoginButton';

// Vitest 는 svgr 를 거치지 않아 SVG 를 컴포넌트로 못 그린다.
vi.mock('@/assets', () => ({
  LogoFullIcon: () => null,
  KakaoIcon: () => null,
  GoogleIcon: () => null,
}));

describe('약관 동의', () => {
  const assign = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('location', { href: 'http://localhost:3000/login', assign });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    assign.mockClear();
    localStorage.clear();
  });

  it('두 약관에 모두 동의해야 소셜 로그인으로 넘어간다', async () => {
    const user = userEvent.setup();
    render(<PolicyAgreeContainer provider='Kakao' />);
    const submit = screen.getByRole('button', { name: '동의하고 계속하기' });

    await user.click(screen.getByRole('checkbox', { name: /서비스 이용약관/ }));
    expect(submit).toBeDisabled();
    await user.click(screen.getByRole('checkbox', { name: /개인정보 처리방침/ }));
    await user.click(submit);

    expect(localStorage.getItem('policyAgreed')).toBe('true');
    expect(assign).toHaveBeenCalledExactlyOnceWith('/oauth2/authorization/kakao');
  });

  it('동의한 적이 없으면 로그인 버튼이 동의 화면으로 이어진다', () => {
    render(<SocialLoginButton provider='Google' />);

    expect(screen.getByRole('link')).toHaveAttribute('href', '/login/agree?provider=Google');
  });

  it('이미 동의한 브라우저에서는 로그인 버튼이 바로 소셜 로그인으로 넘어간다', async () => {
    localStorage.setItem('policyAgreed', 'true');
    render(<SocialLoginButton provider='Google' />);
    await userEvent.click(screen.getByRole('link'));

    expect(assign).toHaveBeenCalledExactlyOnceWith('/oauth2/authorization/google');
  });
});
