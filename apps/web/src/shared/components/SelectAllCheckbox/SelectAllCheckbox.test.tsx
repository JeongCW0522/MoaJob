import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { SelectAllCheckbox } from '@/shared/components/SelectAllCheckbox/SelectAllCheckbox';

const Example = ({ ids }: { ids: number[] }) => {
  const [selectedIds, setSelectedIds] = useState([1, 9]);
  return (
    <>
      <SelectAllCheckbox ids={ids} selectedIds={selectedIds} onSelectedIdsChange={setSelectedIds} />
      <output>{selectedIds.join()}</output>
    </>
  );
};

it('보이는 항목만 모두 고르고 풀며, 보이지 않는 항목(9)의 선택은 남긴다', async () => {
  const user = userEvent.setup();
  render(<Example ids={[1, 2, 3]} />);
  const checkbox = screen.getByRole('checkbox', { name: '전체 선택' });
  expect(checkbox).not.toBeChecked();

  await user.click(checkbox);
  expect(checkbox).toBeChecked();
  expect(screen.getByRole('status')).toHaveTextContent('9,1,2,3');

  await user.click(checkbox);
  expect(checkbox).not.toBeChecked();
  expect(screen.getByRole('status')).toHaveTextContent('9');
});

it('보이는 항목이 없으면 누를 수 없다', () => {
  render(<Example ids={[]} />);
  expect(screen.getByRole('checkbox', { name: '전체 선택' })).toBeDisabled();
});
