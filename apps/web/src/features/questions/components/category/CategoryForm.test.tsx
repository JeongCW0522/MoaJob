import * as Dialog from '@radix-ui/react-dialog';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CategoryForm } from './CategoryForm';

describe('CategoryForm', () => {
  it('중복 오류는 입력을 멈춘 뒤에 띄우고, 추가는 바로 막는다', async () => {
    render(
      <Dialog.Root>
        <CategoryForm
          mode='create'
          existingNames={['React']}
          isPending={false}
          onSubmit={vi.fn()}
        />
      </Dialog.Root>,
    );
    const input = screen.getByRole('textbox', { name: '카테고리 이름' });
    await userEvent.type(input, 'React');
    expect(screen.getByRole('button', { name: '추가' })).toBeDisabled();
    expect(screen.queryByText('이미 같은 이름의 카테고리가 있어요')).not.toBeInTheDocument();
    expect(await screen.findByText('이미 같은 이름의 카테고리가 있어요')).toBeInTheDocument();

    await userEvent.type(input, ' N');
    expect(screen.queryByText('이미 같은 이름의 카테고리가 있어요')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '추가' })).toBeEnabled();
  });
});
