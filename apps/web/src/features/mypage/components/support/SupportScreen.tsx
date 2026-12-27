import Link from 'next/link';
import { ChevronLeft, Mail } from 'lucide-react';
import { FaqItemContainer } from '@/features/mypage/components/support/FaqItemContainer';
import { FAQS } from '@/features/mypage/constants/faqs';
import { CONTACT_EMAIL } from '@/shared/constants/site';

// Figma Screens > 06 마이페이지 > 고객 지원
export const SupportScreen = () => {
  return (
    <div className='flex flex-col gap-4 pb-6 lg:gap-6'>
      <Link
        href='/mypage'
        className='flex items-center gap-1 self-start typo-caption-medium text-neutral-subtle transition-colors hover:text-neutral-default'
      >
        <ChevronLeft aria-hidden='true' className='size-4.5' />
        마이페이지
      </Link>
      <div className='flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6'>
        <section className='rounded-[16px] bg-surface-card pt-5 pb-2 shadow-sm lg:flex-1 lg:pt-6 lg:pb-3'>
          <h2 className='px-4 pb-3 typo-subtitle-medium text-neutral-default lg:px-7 lg:pb-4'>
            자주 묻는 질문
          </h2>
          {FAQS.map((faq, index) => (
            <FaqItemContainer key={faq.question} {...faq} isDefaultOpen={index === 0} />
          ))}
        </section>
        <section className='flex flex-col gap-4 rounded-[16px] bg-surface-card px-4 py-5 shadow-sm lg:w-90 lg:px-6 lg:py-7'>
          <div className='flex flex-col gap-2'>
            <h2 className='typo-subtitle-medium text-neutral-default'>문의하기</h2>
            <p className='typo-caption-regular text-neutral-subtle'>
              찾는 답이 없으면 메일로 알려 주세요.
            </p>
          </div>
          <p className='flex items-center gap-2 typo-caption-regular text-neutral-default'>
            <Mail aria-hidden='true' className='size-4.5 text-neutral-subtle' />
            {CONTACT_EMAIL}
          </p>
          {/* mailto 는 메일 앱이 없는 PC 에서 반응이 없어 Gmail 작성 화면을 새 창으로 연다. */}
          <a
            href={`https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_EMAIL}`}
            target='_blank'
            rel='noopener noreferrer'
            className='flex h-9 items-center justify-center rounded-xl bg-action-secondary-default typo-caption-medium text-primary-default outline-none transition hover:brightness-95 focus-visible:shadow-focus-ring active:brightness-90'
          >
            메일 보내기
          </a>
        </section>
      </div>
    </div>
  );
};
