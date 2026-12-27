import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { SupportScreen } from '@/features/mypage/components/support/SupportScreen';

it('첫 질문만 펼쳐 두고, 누른 질문만 펼치고 접는다', async () => {
  const user = userEvent.setup();
  render(<SupportScreen />);

  const questions = screen.getAllByRole('button');
  expect(questions).toHaveLength(10);
  expect(questions[0]).toHaveAttribute('aria-expanded', 'true');

  const second = questions[1];
  const answer = document.getElementById(second.getAttribute('aria-controls') ?? '');
  expect(second).toHaveAttribute('aria-expanded', 'false');
  expect(answer).toHaveAttribute('inert');

  await user.click(second);
  expect(second).toHaveAttribute('aria-expanded', 'true');
  expect(answer).not.toHaveAttribute('inert');
  expect(questions[0]).toHaveAttribute('aria-expanded', 'true');

  await user.click(second);
  expect(answer).toHaveAttribute('inert');
});
