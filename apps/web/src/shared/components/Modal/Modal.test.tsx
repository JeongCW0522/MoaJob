import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Modal } from '@/shared/components/Modal/Modal';

// 닫으면 부모가 제목과 내용을 바로 비우는 모달(약관, 카테고리 등)과 같은 모양
const TestModal = () => {
  const [name, setName] = useState<string | undefined>('약관');

  return (
    <Modal open={!!name} onOpenChange={() => setName(undefined)} title={name ?? ''}>
      {name && (
        <>
          <p>본문</p>
          <Dialog.Close>취소</Dialog.Close>
        </>
      )}
    </Modal>
  );
};

const updateIsMobile = (matches: boolean) =>
  vi.mocked(window.matchMedia).mockReturnValue({
    matches,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  } as unknown as MediaQueryList);

// jsdom 에 없는 함수를 vaul 이 부른다.
Element.prototype.setPointerCapture = vi.fn();

describe('Modal', () => {
  afterEach(() => updateIsMobile(false));

  it('데스크톱에서는 가운데 모달로 열리고 취소로 닫힌다', async () => {
    render(<TestModal />);
    expect(screen.getByRole('dialog', { name: '약관' })).not.toHaveAttribute('data-vaul-drawer');

    await userEvent.click(screen.getByRole('button', { name: '취소' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('모바일에서는 하단 시트로 열리고 취소로 닫힌다', async () => {
    updateIsMobile(true);
    render(<TestModal />);
    const sheet = screen.getByRole('dialog', { name: '약관' });
    expect(sheet).toHaveAttribute('data-vaul-drawer');
    // 키보드가 바로 올라오지 않게 시트 자체에 포커스를 둔다.
    expect(sheet).toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: '취소' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
