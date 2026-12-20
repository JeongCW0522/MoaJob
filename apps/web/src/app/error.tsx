'use client';

import { useRouter } from 'next/navigation';
import { LogoFullIcon, MascotOopsIcon } from '@/assets';
import { Button } from '@/shared/components/Button/Button';

interface ErrorPageProps {
  retry: () => void;
}

// Figma Screens > 예외 > 500 – 일시적인 오류
const ErrorPage = ({ retry }: ErrorPageProps) => {
  const router = useRouter();

  return (
    <main className='relative flex min-h-dvh flex-col items-center justify-center gap-6 bg-surface-page px-6 text-center'>
      <LogoFullIcon
        role='img'
        aria-label='모아잡'
        className='absolute top-6 left-6 max-lg:h-auto max-lg:w-24.5 lg:top-8 lg:left-10'
      />
      <MascotOopsIcon aria-hidden='true' />
      <h1 className='typo-headline-bold text-neutral-default'>일시적인 오류가 발생했어요</h1>
      <p className='typo-body-regular text-neutral-subtle'>
        잠시 후 다시 시도해주세요.
        <br />
        문제가 계속되면 새로고침 해주세요.
      </p>
      <div className='flex gap-2 pt-2'>
        {/* retry 는 화면 데이터를 다시 불러와 다시 그린다. */}
        <Button variant='Outline' onClick={retry}>
          새로고침
        </Button>
        <Button onClick={() => router.back()}>이전 페이지로 이동</Button>
      </div>
    </main>
  );
};

export default ErrorPage;
