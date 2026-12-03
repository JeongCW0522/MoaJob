import { Ellipsis, Plus } from 'lucide-react';
import { Button } from '@/shared/components/Button/Button';

const VARIANTS = ['Primary', 'Secondary', 'Outline', 'Ghost', 'Danger'] as const;
const SIZES = ['l', 'm', 's'] as const;
const ICON_ONLY_VARIANTS = ['Ghost', 'Danger', 'Outline'] as const;
const ICON_ONLY_SIZES = ['m', 's'] as const;

export const ButtonExample = () => {
  return (
    <section className='flex flex-col gap-6 rounded-2xl bg-surface-card p-8'>
      <h2 className='typo-title-bold text-neutral-default'>Button</h2>

      <div className='flex flex-col gap-4'>
        <h3 className='typo-body-medium text-neutral-subtle'>텍스트 · 비활성 · 아이콘 + 텍스트</h3>
        {VARIANTS.map((variant) => (
          <div key={variant} className='flex items-center gap-6'>
            <span className='w-20 typo-caption-regular text-neutral-subtle'>{variant}</span>
            {SIZES.map((size) => (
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
              <Button key={size} variant={variant} size={size} icon={<Ellipsis />} aria-label='더보기' />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
};
