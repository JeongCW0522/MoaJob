import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAutoSaveField } from '@/features/job-detail/hooks/useAutoSaveField';

interface FieldProps {
  isRequired?: boolean;
  onSave: (value: string) => void;
}

const Field = ({ isRequired, onSave }: FieldProps) => (
  <input {...useAutoSaveField({ value: '토스', isRequired, onSave })} />
);

const updateInput = (value: string) =>
  fireEvent.change(screen.getByRole('textbox'), { target: { value } });

describe('useAutoSaveField', () => {
  const onSave = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    onSave.mockClear();
  });
  afterEach(() => vi.useRealTimers());

  it('입력을 멈추면 마지막 값만 한 번 저장한다', () => {
    render(<Field onSave={onSave} />);
    updateInput('토스뱅');
    updateInput('토스뱅크');
    expect(onSave).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(800));
    expect(onSave).toHaveBeenCalledExactlyOnceWith('토스뱅크');
  });

  it('칸을 벗어나면 바로 저장하고 다시 저장하지 않는다', () => {
    render(<Field onSave={onSave} />);
    updateInput('카카오');
    fireEvent.blur(screen.getByRole('textbox'));
    act(() => vi.advanceTimersByTime(800));
    expect(onSave).toHaveBeenCalledExactlyOnceWith('카카오');
  });

  it('입력 직후 화면을 떠나도 저장한다', () => {
    const { unmount } = render(<Field onSave={onSave} />);
    updateInput('카카오');
    unmount();
    vi.advanceTimersByTime(800);
    expect(onSave).toHaveBeenCalledExactlyOnceWith('카카오');
  });

  it('필수 값을 비우면 저장하지 않고 벗어날 때 되돌린다', () => {
    render(<Field isRequired onSave={onSave} />);
    updateInput(' ');
    fireEvent.blur(screen.getByRole('textbox'));
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox')).toHaveValue('토스');
  });
});
