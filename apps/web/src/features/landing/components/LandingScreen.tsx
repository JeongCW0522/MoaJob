import { LogoFullIcon, MascotHappyIcon } from '@/assets';
import { AddJobDemo } from '@/features/landing/components/demo/AddJobDemo';
import { DashboardDemoContainer } from '@/features/landing/components/demo/DashboardDemoContainer';
import { InterviewDemoContainer } from '@/features/landing/components/demo/InterviewDemoContainer';
import { TodoDemo } from '@/features/landing/components/demo/TodoDemo';
import { LandingFooterContainer } from '@/features/landing/components/LandingFooterContainer';
import { ScrollRevealContainer } from '@/features/landing/components/ScrollRevealContainer';
import { SectionBody } from '@/features/landing/components/SectionBody';
import { SectionTitle } from '@/features/landing/components/SectionTitle';
import { StartLink } from '@/features/landing/components/StartLink';
import { FAQS } from '@/features/landing/constants/faqs';

// Figma Screens > 00 랜딩페이지 (제안)
export const LandingScreen = () => {
  return (
    <div className='bg-surface-card'>
      <header className='px-5 lg:px-10'>
        <div className='mx-auto flex h-14 max-w-280 items-center justify-between lg:h-16'>
          <LogoFullIcon role='img' aria-label='모아잡' className='max-lg:h-auto max-lg:w-26' />
          <div className='flex gap-2'>
            <StartLink variant='Ghost' size='m' className='max-lg:hidden'>
              로그인
            </StartLink>
            <StartLink size='m'>시작하기</StartLink>
          </div>
        </div>
      </header>

      <section className='bg-linear-to-b from-neutral-0 to-primary-200 px-5 pt-12 pb-14 lg:px-10 lg:pt-22 lg:pb-24'>
        <div className='mx-auto max-w-280'>
          <div className='flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between'>
            <h1 className='text-[36px] leading-[1.4] font-bold tracking-[-0.02em] text-neutral-default lg:text-[60px] lg:leading-[1.28]'>
              흩어진 채용 공고,
              <br />한 곳에 모아잡
            </h1>
            <div className='flex flex-col gap-7 lg:items-start lg:gap-6'>
              <SectionBody>
                여러 채용 사이트의 공고를 모으고 <br className='max-lg:hidden' />
                마감일부터 전형 결과, 면접 준비까지 관리하세요.
              </SectionBody>
              <StartLink>모아잡 시작하기</StartLink>
            </div>
          </div>
          <div className='mt-10 lg:mt-16'>
            <DashboardDemoContainer />
          </div>
        </div>
      </section>

      <section className='px-5 py-18 lg:px-10 lg:py-30'>
        <div className='mx-auto flex max-w-280 flex-col gap-7 lg:flex-row lg:items-center lg:justify-between lg:gap-10'>
          <div className='scroll-reveal flex flex-col gap-3 lg:shrink-0 lg:gap-5'>
            <SectionTitle>
              공고 링크만
              <br />
              붙여 넣으세요
            </SectionTitle>
            <SectionBody>
              회사명과 포지션, 고용 형태, 마감일을 불러와 채워 드려요.{' '}
              <br className='max-lg:hidden' />
              원티드, 사람인, 잡코리아, 링커리어와 회사 채용 <br className='max-lg:hidden' />
              페이지를 지원하고, 불러오지 못한 공고는 <br className='max-lg:hidden' />
              직접 입력할 수 있어요.
            </SectionBody>
          </div>
          <AddJobDemo />
        </div>
      </section>

      <section className='bg-surface-page px-5 py-18 lg:px-10 lg:py-30'>
        <div className='mx-auto flex max-w-280 flex-col gap-5 lg:flex-row-reverse lg:items-center lg:justify-between lg:gap-10'>
          <div className='scroll-reveal flex flex-col gap-3 lg:gap-5'>
            <SectionTitle>
              오늘 챙길 일을
              <br />
              먼저 알려 드려요
            </SectionTitle>
            <SectionBody>
              아직 지원하지 않은 공고, 결과를 기다리는 공고, <br className='max-lg:hidden' />
              회고를 남길 공고를 이번 주 할 일로 모아 보여 드려요. <br className='max-lg:hidden' />
              지원하지 않은 공고는 마감 하루 전에 알림으로 <br className='max-lg:hidden' />
              다시 알려 드려요.
            </SectionBody>
          </div>
          <TodoDemo />
        </div>
      </section>

      <section className='px-5 py-18 lg:px-10 lg:py-30'>
        <div className='mx-auto flex max-w-280 flex-col gap-7 lg:gap-12'>
          <div className='scroll-reveal flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between'>
            <SectionTitle>
              서류부터 최종 면접까지
              <br />
              공고마다 기록하세요
            </SectionTitle>
            <SectionBody>
              단계별 결과를 남기고 예상 질문과 답변을 정리하세요. <br className='max-lg:hidden' />
              잘 정리한 답변은 질문 은행에 저장해 <br className='max-lg:hidden' />
              다음 면접에서 다시 꺼내 쓸 수 있어요.
            </SectionBody>
          </div>
          <InterviewDemoContainer />
        </div>
      </section>

      <section className='bg-surface-page px-5 py-18 lg:px-10 lg:py-30'>
        <div className='mx-auto flex max-w-280 flex-col gap-5 lg:gap-10'>
          <div className='scroll-reveal'>
            <SectionTitle>자주 묻는 질문</SectionTitle>
          </div>
          <dl>
            {FAQS.map(({ question, answer }) => (
              <div
                key={question}
                className='scroll-reveal flex flex-col gap-2 border-t border-default py-5 lg:flex-row lg:gap-10 lg:py-7'
              >
                <dt className='typo-body-medium text-neutral-default lg:w-110 lg:shrink-0 lg:text-subtitle lg:leading-[1.4]'>
                  {question}
                </dt>
                <dd className='typo-caption-regular break-keep text-neutral-subtle lg:text-body'>
                  {answer}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className='px-5 py-14 lg:px-10 lg:py-24'>
        <div className='scroll-reveal mx-auto grid max-w-280 gap-6 rounded-[24px] bg-primary-200 px-6 py-8 lg:grid-cols-[1fr_auto] lg:gap-y-7 lg:px-18 lg:py-14'>
          <div className='lg:self-end'>
            <SectionTitle>
              지금 보고 있는 공고부터
              <br />
              모아 보세요
            </SectionTitle>
          </div>
          <MascotHappyIcon
            aria-hidden='true'
            className='h-33.75 w-40.5 lg:row-span-2 lg:h-48.75 lg:w-58.5'
          />
          <StartLink className='lg:self-start lg:justify-self-start'>모아잡 시작하기</StartLink>
        </div>
      </section>

      <LandingFooterContainer />
      <ScrollRevealContainer />
    </div>
  );
};
