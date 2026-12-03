import { ButtonExample } from '@/features/example/components/ButtonExample';

// 공통 컴포넌트를 만들면 여기에 섹션을 하나씩 추가한다.
export const ComponentExample = () => {
  return (
    <div className='mx-auto flex w-full max-w-6xl flex-col gap-8 px-8 py-10'>
      <h1 className='typo-headline-bold text-neutral-default'>공통 컴포넌트</h1>
      <ButtonExample />
    </div>
  );
};
