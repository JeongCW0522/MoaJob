import { Activity } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { SupportScreen } from '@/features/mypage/components/support/SupportScreen';

it('처음에는 모두 닫혀 있고, 누른 질문만 펼치고 접는다', async () => {
  const user = userEvent.setup();
  render(<SupportScreen />);

  const questions = screen.getAllByRole('button');
  expect(questions).toHaveLength(10);
  for (const question of questions) expect(question).toHaveAttribute('aria-expanded', 'false');

  const second = questions[1];
  const answer = document.getElementById(second.getAttribute('aria-controls') ?? '');
  expect(answer).toHaveAttribute('inert');

  await user.click(second);
  expect(second).toHaveAttribute('aria-expanded', 'true');
  expect(answer).not.toHaveAttribute('inert');
  expect(questions[0]).toHaveAttribute('aria-expanded', 'false');

  await user.click(second);
  expect(answer).toHaveAttribute('inert');
});

it('페이지를 나갔다가 돌아오면 펼친 질문이 닫혀 있다', async () => {
  const user = userEvent.setup();
  // Next.js 는 나간 페이지를 Activity 로 숨겨 둔다.
  const { rerender } = render(
    <Activity mode='visible'>
      <SupportScreen />
    </Activity>,
  );
  const [question] = screen.getAllByRole('button');
  await user.click(question);
  expect(question).toHaveAttribute('aria-expanded', 'true');

  for (const mode of ['hidden', 'visible'] as const) {
    rerender(
      <Activity mode={mode}>
        <SupportScreen />
      </Activity>,
    );
  }
  expect(screen.getAllByRole('button')[0]).toBe(question);
  expect(question).toHaveAttribute('aria-expanded', 'false');
});
