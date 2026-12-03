import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createToast, useToastStore } from './toastStore';

describe('toastStore', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('토스트를 띄우고 3초 뒤에 지운다', () => {
    createToast({ type: 'Success', message: '공고가 추가되었어요' });
    expect(useToastStore.getState().toasts).toHaveLength(1);

    vi.advanceTimersByTime(3000);
    expect(useToastStore.getState().toasts).toHaveLength(0);
  });
});
