'use client';

import { useRouter } from 'next/navigation';
import { LogoFullIcon, MascotLostIcon } from '@/assets';
import { Button } from '@/shared/components/Button/Button';

// Figma Screens > 예외 > 404 – 페이지를 찾을 수 없음
const NotFoundPage = () => {
  const router = useRouter();

  return (
    <main className='relative flex min-h-dvh flex-col items-center justify-center gap-6 bg-surface-page px-5 text-center'>
      <LogoFullIcon role='img' aria-label='모아잡' className='absolute top-8 left-10' />
      <MascotLostIcon aria-hidden='true' />
      <h1 className='typo-headline-bold text-neutral-default'>페이지를 찾을 수 없어요</h1>
      <p className='typo-body-regular text-neutral-subtle'>
        주소가 잘못되었거나 삭제된 페이지예요.
        <br />
        이전 페이지에서 다시 시작해보세요.
      </p>
      <div className='pt-2'>
        <Button onClick={() => router.push('/')}>이전 페이지로 이동</Button>
      </div>
    </main>
  );
};

export default NotFoundPage;
