import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Input } from './Input';

describe('Input', () => {
  it('에러가 있으면 도움말 대신 에러 문구를 보여 주고 invalid 로 표시한다', () => {
    render(<Input label='공고 링크' helper='도움말' error='에러 문구' />);

    const input = screen.getByLabelText('공고 링크');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('에러 문구');
    expect(screen.queryByText('도움말')).not.toBeInTheDocument();
  });
});
