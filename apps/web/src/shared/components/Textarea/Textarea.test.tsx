import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Textarea } from './Textarea';

describe('Textarea', () => {
  it('입력한 글자 수를 최대 글자 수와 함께 보여 준다', async () => {
    render(<Textarea label='답변' maxLength={1000} defaultValue='안녕' />);
    expect(screen.getByText('2 / 1000')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('답변'), '하세요');
    expect(screen.getByText('5 / 1000')).toBeInTheDocument();
  });
});
