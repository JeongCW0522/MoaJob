import { Suspense } from 'react';
import { LoginBgCircle, LoginIllustration, LogoFullIcon } from '@/assets';
import { LoginErrorToast } from '@/features/login/components/LoginErrorToast';
import { SocialLoginButton } from '@/features/login/components/SocialLoginButton';

// Figma Screens > 01 로그인. 1024px 이상은 데스크톱, 미만은 모바일 시안을 따른다.
export const LoginScreen = () => {
  return (
    <>
      <div className='hidden min-h-dvh items-center bg-[linear-gradient(148deg,#fbfaff_0%,#f1ecff_39.286%,#e9eeff_71.429%)] lg:flex'>
        <div className='mx-auto flex w-full max-w-360 items-center justify-between gap-10 px-35'>
          <div className='flex min-w-0 flex-1 flex-col gap-2'>
            <LogoFullIcon aria-label='모아잡' className='mb-5' />
            <h1 className='text-[40px] leading-[1.3] font-bold text-neutral-default'>
              흩어진 채용 공고,
              <br />한 곳에 모아잡
            </h1>
            <p className='mb-6 typo-body-regular text-neutral-subtle'>
              지원한 공고부터 전형 결과, 면접 준비까지 한 곳에서 관리하세요.
            </p>
            <LoginIllustration aria-hidden='true' width={600} height={462} />
          </div>

          <section className='flex w-105 shrink-0 flex-col gap-7 rounded-[16px] border border-neutral-0 bg-surface-card px-10 py-11 shadow-lg'>
            <div className='flex flex-col gap-1.5'>
              <h2 className='typo-headline-bold text-neutral-default'>로그인</h2>
              <p className='typo-body-regular text-neutral-subtle'>
                소셜 계정으로 간편하게 시작하세요
              </p>
            </div>
            <div className='flex flex-col gap-3'>
              <SocialLoginButton provider='Kakao' />
              <SocialLoginButton provider='Google' />
            </div>
            <div className='flex flex-col gap-1 rounded-xl bg-status-info-bg px-4 py-3.5'>
              <p className='text-caption leading-normal font-bold text-status-info-text'>
                처음이신가요?
              </p>
              <p className='typo-small-regular text-neutral-subtle'>
                별도 회원가입 없이 소셜 로그인으로 바로 시작할 수 있어요.
              </p>
            </div>
            <p className='typo-small-regular text-neutral-disabled text-center'>
              로그인 시 <span className='underline'>서비스 이용약관</span> 및{' '}
              <span className='underline'>개인정보 처리방침</span>에 동의하게 됩니다.
            </p>
          </section>
        </div>
      </div>

      <div className='relative flex min-h-dvh flex-col gap-3 overflow-hidden bg-surface-card px-6 pt-4 pb-10 lg:hidden'>
        <LoginBgCircle aria-hidden='true' className='pointer-events-none absolute top-0 left-0' />
        <div className='h-47.5 shrink-0' />
        <LogoFullIcon aria-label='모아잡' width={100} height={27} className='relative mb-1' />
        <div className='relative flex flex-col gap-2.5'>
          <h1 className='text-[28px] leading-[1.35] font-bold text-neutral-default'>
            흩어진 채용 공고,
            <br />한 곳에 모아잡
          </h1>
          <p className='typo-caption-regular text-neutral-subtle'>
            지원한 공고부터 면접 준비까지 한 곳에서 관리하세요.
          </p>
        </div>
        <div className='h-7 shrink-0' />
        <div className='relative flex flex-col gap-5'>
          <div className='flex flex-col gap-3'>
            <SocialLoginButton provider='Kakao' />
            <SocialLoginButton provider='Google' />
          </div>
          <p className='typo-small-regular text-neutral-disabled text-center'>
            로그인 시 <span className='underline'>서비스 이용약관</span> 및{' '}
            <span className='underline'>개인정보 처리방침</span>에 동의하게 됩니다.
          </p>
        </div>
      </div>

      <Suspense>
        <LoginErrorToast />
      </Suspense>
    </>
  );
};
