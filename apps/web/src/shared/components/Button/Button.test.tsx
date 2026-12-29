import { render, screen } from '@testing-library/react';
import { Ellipsis, Plus } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('텍스트 버튼은 기본 Primary·M 이고 type=button 이다', () => {
    render(<Button>저장</Button>);
    const button = screen.getByRole('button', { name: '저장' });

    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass(
      'bg-action-primary-default',
      'enabled:active:bg-action-primary-pressed',
      'h-9',
      'px-4',
      'typo-caption-medium',
    );
    expect(button).not.toHaveClass('typo-body-medium');
  });

  it('아이콘 + 텍스트는 아이콘을 텍스트 앞에 그린다', () => {
    render(
      <Button size='m' icon={<Plus data-testid='icon' />}>
        추가
      </Button>,
    );
    const button = screen.getByRole('button', { name: '추가' });

    expect(button.firstChild).toBe(screen.getByTestId('icon'));
    expect(button).toHaveClass('h-9', 'typo-caption-medium');
  });

  it('아이콘만 있으면 정사각형 IconButton 크기로 바뀐다', () => {
    render(<Button variant='Ghost' size='s' icon={<Ellipsis />} aria-label='더보기' />);
    const button = screen.getByRole('button', { name: '더보기' });

    expect(button).toHaveClass('size-7', 'rounded-lg', 'px-0');
    expect(button).not.toHaveClass('h-7', 'px-3', 'rounded-xl');
  });

  it('아이콘만 있는 Danger 는 배경 없이 hover 에서만 빨갛게 된다', () => {
    render(<Button variant='Danger' size='m' icon={<Ellipsis />} aria-label='삭제' />);
    const button = screen.getByRole('button', { name: '삭제' });

    expect(button).toHaveClass(
      'bg-transparent',
      'text-neutral-subtle',
      'enabled:hover:bg-status-danger-bg',
    );
    expect(button).not.toHaveClass(
      'bg-action-danger-default',
      'enabled:hover:bg-action-danger-hover',
      'enabled:active:bg-action-danger-pressed',
    );
  });

  it('바깥 className 이 variant 클래스를 덮어쓴다', () => {
    render(<Button className='w-full bg-action-danger-default'>확인</Button>);
    const button = screen.getByRole('button', { name: '확인' });

    expect(button).toHaveClass('w-full', 'bg-action-danger-default');
    expect(button).not.toHaveClass('bg-action-primary-default');
  });
});
