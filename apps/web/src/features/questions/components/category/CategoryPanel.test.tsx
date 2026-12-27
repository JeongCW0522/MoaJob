import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { CategoryPanel } from '@/features/questions/components/category/CategoryPanel';
import { axiosInstance } from '@/shared/lib/api';
import type { BankCategory } from '@/shared/types/questionBank';

const REACT = { id: 1, name: 'React' };
const JS = { id: 2, name: 'JavaScript' };
const CS = { id: 3, name: 'CS' };

const getPanel = (client: QueryClient, categories: BankCategory[]) => (
  <QueryClientProvider client={client}>
    <CategoryPanel categories={categories} questions={[]} onSelect={vi.fn()} onAdd={vi.fn()} />
  </QueryClientProvider>
);
const openEditor = () =>
  userEvent.click(screen.getByRole('button', { name: '카테고리 순서 편집' }));

afterEach(() => {
  vi.restoreAllMocks();
});

it('편집하는 동안 추가·삭제된 카테고리까지 맞춰 저장하고, 실패하면 편집 상태를 남긴다', async () => {
  const put = vi.spyOn(axiosInstance, 'put').mockRejectedValueOnce(new Error('500'));
  const client = new QueryClient();
  const { rerender } = render(getPanel(client, [REACT, JS]));
  await openEditor();
  expect(screen.queryByRole('button', { name: /전체/ })).not.toBeInTheDocument();
  rerender(getPanel(client, [JS, CS]));

  await userEvent.click(screen.getByRole('button', { name: '저장' }));
  expect(put).toHaveBeenLastCalledWith('/bank/categories/order', { ids: [2, 3] });
  await waitFor(() => expect(screen.getByRole('button', { name: '저장' })).toBeEnabled());

  put.mockResolvedValue({ data: { data: null } });
  await userEvent.click(screen.getByRole('button', { name: '저장' }));
  expect(await screen.findByRole('button', { name: /전체/ })).toBeInTheDocument();
});

it('취소하면 저장하지 않고, 카테고리가 하나면 순서 편집을 숨긴다', async () => {
  const put = vi.spyOn(axiosInstance, 'put');
  const client = new QueryClient();
  const { rerender } = render(getPanel(client, [REACT, JS]));
  await openEditor();
  await userEvent.click(screen.getByRole('button', { name: '취소' }));
  expect(put).not.toHaveBeenCalled();

  rerender(getPanel(client, [REACT]));
  expect(screen.queryByRole('button', { name: '카테고리 순서 편집' })).not.toBeInTheDocument();
});
