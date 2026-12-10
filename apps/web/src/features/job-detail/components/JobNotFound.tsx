import { useRouter } from 'next/navigation';
import { LogoFullIcon, MascotSadIcon } from '@/assets';
import { Button } from '@/shared/components/Button/Button';

// Figma Screens > 예외 > 삭제된 공고 접근
export const JobNotFound = () => {
  const router = useRouter();

  return (
    <main className='relative flex min-h-dvh flex-col items-center justify-center gap-6 bg-surface-page px-5 text-center'>
      <LogoFullIcon role='img' aria-label='모아잡' className='absolute top-8 left-10' />
      <MascotSadIcon aria-hidden='true' />
      <h1 className='typo-headline-bold text-neutral-default'>삭제되었거나 존재하지 않는 공고예요</h1>
      <p className='typo-body-regular text-neutral-subtle'>
        알림이나 북마크한 링크의 공고가 이미 삭제되었을 수 있어요.
      </p>
      <div className='pt-2'>
        <Button onClick={() => router.push('/')}>대시보드로 이동</Button>
      </div>
    </main>
  );
};
