import { User } from 'lucide-react';
import { MypageAccountDeco } from '@/assets';
import type { MyProfile } from '@/shared/types/myProfile';

interface AccountCardProps {
  profile: MyProfile;
}

// Figma 마이페이지 > AccountCard
export const AccountCard = ({ profile }: AccountCardProps) => {
  return (
    <section className='relative flex items-center gap-4 overflow-hidden rounded-[16px] bg-linear-to-r from-primary-100 via-[#fbf9ff] via-60% to-[#eee6ff] px-7 py-6 shadow-sm max-lg:px-4 max-lg:py-5'>
      <MypageAccountDeco
        aria-hidden='true'
        className='absolute top-0 right-0 max-lg:[&>circle:last-child]:hidden'
      />
      <span className='relative flex size-14 shrink-0 items-center justify-center rounded-full bg-primary-200 text-primary-500'>
        <User aria-hidden='true' className='size-6.5' />
      </span>
      <div className='relative flex min-w-0 flex-1 flex-col gap-1'>
        <div className='flex items-center gap-2'>
          <h1 className='typo-title-bold text-neutral-default'>{profile.name}</h1>
          {profile.provider === 'kakao' && (
            <span className='rounded-sm bg-[#fee500] px-2 py-0.5 typo-small-medium text-neutral-default'>
              카카오 로그인
            </span>
          )}
        </div>
        <p className='typo-caption-regular text-neutral-subtle'>{profile.email}</p>
        <p className='typo-caption-regular text-neutral-subtle'>
          가입일 {profile.joinedAt.replaceAll('-', '.')} · <br className='lg:hidden' />
          등록한 공고 {profile.jobCount}개 · 질문 {profile.questionCount}개
        </p>
      </div>
    </section>
  );
};
