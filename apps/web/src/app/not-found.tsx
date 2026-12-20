'use client';

import { usePathname, useRouter } from 'next/navigation';
import { LogoFullIcon, MascotLostIcon } from '@/assets';
import { JobNotFound } from '@/features/job-detail/components/JobNotFound';
import { Button } from '@/shared/components/Button/Button';

// Figma Screens > 예외 > 404 – 페이지를 찾을 수 없음
const NotFoundPage = () => {
  const router = useRouter();
  const pathname = usePathname();

  // jobs/[jobId] 에 not-found 를 따로 두면 (main) layout 의 헤더가 남아 시안과 달라서 여기서 나눈다.
  if (/^\/jobs\/[^/]+$/.test(pathname)) return <JobNotFound />;

  return (
    <main className='relative flex min-h-dvh flex-col items-center justify-center gap-6 bg-surface-page px-6 text-center'>
      <LogoFullIcon
        role='img'
        aria-label='모아잡'
        className='absolute top-6 left-6 max-lg:h-auto max-lg:w-24.5 lg:top-8 lg:left-10'
      />
      <MascotLostIcon aria-hidden='true' />
      <h1 className='typo-headline-bold text-neutral-default'>페이지를 찾을 수 없어요</h1>
      <p className='typo-body-regular text-neutral-subtle'>
        주소가 잘못되었거나 삭제된 페이지예요.
        <br />
        이전 페이지에서 다시 시작해보세요.
      </p>
      <div className='pt-2'>
        <Button onClick={() => router.back()}>이전 페이지로 이동</Button>
      </div>
    </main>
  );
};

export default NotFoundPage;
