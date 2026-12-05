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

  it('시간이 지나 사라질 때만 onExpire 를 부른다', () => {
    const onExpire = vi.fn();
    createToast({ type: 'Success', message: '공고를 삭제했어요', onExpire });
    vi.advanceTimersByTime(3000);
    expect(onExpire).toHaveBeenCalledOnce();
  });

  it('액션으로 먼저 닫으면 onExpire 를 부르지 않는다', () => {
    const onExpire = vi.fn();
    createToast({ type: 'Success', message: '공고를 삭제했어요', onExpire });
    const { toasts, deleteToast } = useToastStore.getState();
    deleteToast(toasts[0].id);
    vi.advanceTimersByTime(3000);
    expect(onExpire).not.toHaveBeenCalled();
  });
});
