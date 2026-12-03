'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BriefcaseBusiness, Calendar, Ellipsis, LayoutDashboard, Link, Plus } from 'lucide-react';
import { Badge } from '@/shared/components/Badge/Badge';
import { Button } from '@/shared/components/Button/Button';
import { Checkbox } from '@/shared/components/Checkbox/Checkbox';
import { FilterTab } from '@/shared/components/FilterTab/FilterTab';
import { Input } from '@/shared/components/Input/Input';
import { NavItem } from '@/shared/components/NavItem/NavItem';
import { NotificationBell } from '@/shared/components/NotificationBell/NotificationBell';
import { Pagination } from '@/shared/components/Pagination/Pagination';
import { Select } from '@/shared/components/Select/Select';
import { SortToggle } from '@/shared/components/SortToggle/SortToggle';
import { StageStep } from '@/shared/components/StageStep/StageStep';
import { Textarea } from '@/shared/components/Textarea/Textarea';
import { jobUrlSchema } from '@/shared/lib';

const BUTTON_VARIANTS = ['Primary', 'Secondary', 'Outline', 'Ghost', 'Danger'] as const;
const BUTTON_SIZES = ['l', 'm', 's'] as const;
const ICON_ONLY_VARIANTS = ['Ghost', 'Danger', 'Outline'] as const;
const ICON_ONLY_SIZES = ['m', 's'] as const;
const BADGE_COLORS = ['Neutral', 'Primary', 'Success', 'Warning', 'Danger'] as const;
const STAGE_RESULTS = ['Pending', 'Pass', 'Fail', 'None'] as const;
const EMPLOYMENT_OPTIONS = [
  { label: '정규직', value: 'fullTime' },
  { label: '계약직', value: 'contract' },
  { label: '3개월 인턴', value: 'intern3' },
  { label: '6개월 인턴', value: 'intern6' },
  { label: '기타', value: 'etc' },
];
const SORT_OPTIONS = [
  { label: '최신순', value: 'latest' },
  { label: '마감 임박순', value: 'deadline' },
] as const;

// 공통 컴포넌트를 만들면 맨 아래에 섹션을 하나씩 추가한다.
export const ExampleContainer = () => {
  const [page, setPage] = useState(1);
  const [submittedUrl, setSubmittedUrl] = useState('');
  const [employment, setEmployment] = useState<string>();
  const [sort, setSort] = useState<(typeof SORT_OPTIONS)[number]['value']>('latest');
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(jobUrlSchema), mode: 'onChange', defaultValues: { url: '' } });

  const handleUrlSubmit = handleSubmit(({ url }) => setSubmittedUrl(url));

  return (
    <div className='mx-auto flex w-full max-w-6xl flex-col gap-8 px-8 py-10'>
      <h1 className='typo-headline-bold text-neutral-default'>공통 컴포넌트</h1>

      <section className='flex flex-col gap-6 rounded-2xl bg-surface-card p-8'>
        <h2 className='typo-title-bold text-neutral-default'>Button</h2>

        <div className='flex flex-col gap-4'>
          <h3 className='typo-body-medium text-neutral-subtle'>
            텍스트 · 비활성 · 아이콘 + 텍스트
          </h3>
          {BUTTON_VARIANTS.map((variant) => (
            <div key={variant} className='flex items-center gap-6'>
              <span className='w-20 typo-caption-regular text-neutral-subtle'>{variant}</span>
              {BUTTON_SIZES.map((size) => (
                <div key={size} className='flex items-center gap-2'>
                  <Button variant={variant} size={size}>
                    버튼
                  </Button>
                  <Button variant={variant} size={size} disabled>
                    버튼
                  </Button>
                  <Button variant={variant} size={size} icon={<Plus />}>
                    버튼
                  </Button>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className='flex flex-col gap-4'>
          <h3 className='typo-body-medium text-neutral-subtle'>아이콘만</h3>
          {ICON_ONLY_VARIANTS.map((variant) => (
            <div key={variant} className='flex items-center gap-6'>
              <span className='w-20 typo-caption-regular text-neutral-subtle'>{variant}</span>
              {ICON_ONLY_SIZES.map((size) => (
                <Button
                  key={size}
                  variant={variant}
                  size={size}
                  icon={<Ellipsis />}
                  aria-label='더보기'
                />
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className='flex flex-col gap-3 rounded-2xl bg-surface-card p-8'>
        <h2 className='typo-title-bold text-neutral-default'>Badge</h2>
        <div className='flex items-center gap-4'>
          {BADGE_COLORS.map((color) => (
            <div key={color} className='flex items-center gap-2'>
              <Badge color={color}>사람인</Badge>
              <Badge color={color} size='s'>
                사람인
              </Badge>
              <Badge color={color} dot>
                사람인
              </Badge>
            </div>
          ))}
        </div>
      </section>

      <section className='flex flex-col gap-3 rounded-2xl bg-surface-card p-8'>
        <h2 className='typo-title-bold text-neutral-default'>StageStep</h2>
        <div className='flex items-center gap-4'>
          {STAGE_RESULTS.map((result) => (
            <StageStep key={result} stage='1차 면접' result={result} />
          ))}
        </div>
      </section>

      <section className='flex flex-col gap-3 rounded-2xl bg-surface-card p-8'>
        <h2 className='typo-title-bold text-neutral-default'>FilterTab</h2>
        <div className='flex items-center gap-4'>
          <FilterTab selected count={12}>
            전체
          </FilterTab>
          <FilterTab count={12}>전체</FilterTab>
        </div>
      </section>

      <section className='flex flex-col gap-3 rounded-2xl bg-surface-card p-8'>
        <h2 className='typo-title-bold text-neutral-default'>NavItem</h2>
        <div className='flex w-[228px] flex-col gap-1'>
          <NavItem href='/example' active icon={<LayoutDashboard />}>
            대시보드
          </NavItem>
          <NavItem href='/example' icon={<BriefcaseBusiness />}>
            채용 공고
          </NavItem>
        </div>
      </section>

      <section className='flex flex-col gap-3 rounded-2xl bg-surface-card p-8'>
        <h2 className='typo-title-bold text-neutral-default'>Pagination</h2>
        <Pagination page={page} totalPages={12} onPageChange={setPage} />
      </section>

      <section className='flex flex-col gap-3 rounded-2xl bg-surface-card p-8'>
        <h2 className='typo-title-bold text-neutral-default'>NotificationBell</h2>
        <div className='flex items-center gap-4'>
          <NotificationBell />
          <NotificationBell count={3} />
          <NotificationBell count={12} />
        </div>
      </section>

      <section className='flex flex-col gap-3 rounded-2xl bg-surface-card p-8'>
        <h2 className='typo-title-bold text-neutral-default'>Input</h2>
        <form noValidate onSubmit={handleUrlSubmit} className='flex w-90 flex-col gap-3'>
          <Input
            label='공고 링크'
            placeholder='예: https://www.saramin.co.kr/...'
            helper='사람인, 잡코리아, 원티드, 기업 채용 페이지 링크를 붙여넣어 주세요.'
            icon={<Link />}
            error={errors.url?.message}
            {...register('url')}
          />
          <Button type='submit' size='m' className='self-start'>
            확인
          </Button>
          {submittedUrl && (
            <p className='typo-caption-regular text-neutral-subtle'>제출한 링크: {submittedUrl}</p>
          )}
        </form>
        <Input
          className='w-90'
          label='공고 링크'
          placeholder='수정할 수 없어요'
          helper='사람인, 잡코리아, 원티드, 기업 채용 페이지 링크를 붙여넣어 주세요.'
          icon={<Link />}
          disabled
        />
      </section>

      <section className='flex flex-col gap-3 rounded-2xl bg-surface-card p-8'>
        <h2 className='typo-title-bold text-neutral-default'>Textarea</h2>
        <Textarea className='w-[520px]' label='답변' placeholder='답변을 입력해주세요' maxLength={1000} />
      </section>

      <section className='flex flex-col gap-3 rounded-2xl bg-surface-card p-8'>
        <h2 className='typo-title-bold text-neutral-default'>Select</h2>
        <div className='flex items-start gap-4'>
          <Select
            className='w-[240px]'
            label='고용 형태'
            options={EMPLOYMENT_OPTIONS}
            value={employment}
            onValueChange={setEmployment}
          />
          <Select className='w-[240px]' label='마감일' icon={<Calendar />} options={EMPLOYMENT_OPTIONS} />
          <Select className='w-[240px]' label='고용 형태' options={EMPLOYMENT_OPTIONS} value='fullTime' disabled />
        </div>
      </section>

      <section className='flex flex-col gap-3 rounded-2xl bg-surface-card p-8'>
        <h2 className='typo-title-bold text-neutral-default'>Checkbox</h2>
        <div className='flex items-center gap-6'>
          <Checkbox>마감일 없음 (상시 채용)</Checkbox>
          <Checkbox defaultChecked>마감일 없음 (상시 채용)</Checkbox>
          <Checkbox disabled>마감일 없음 (상시 채용)</Checkbox>
          <Checkbox disabled defaultChecked>
            마감일 없음 (상시 채용)
          </Checkbox>
        </div>
      </section>

      <section className='flex flex-col gap-3 rounded-2xl bg-surface-card p-8'>
        <h2 className='typo-title-bold text-neutral-default'>SortToggle</h2>
        <SortToggle options={[...SORT_OPTIONS]} value={sort} onChange={setSort} />
      </section>
    </div>
  );
};
