import { Activity } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CoverLettersContainer } from '@/features/cover-letters/components/CoverLettersContainer';
import type { CoverLetter, CoverLetterJob } from '@/features/cover-letters/types/coverLetters';
import { axiosInstance } from '@/shared/lib/api';

// Vitest 는 svgr 를 거치지 않아 SVG 를 컴포넌트로 못 그린다.
vi.mock('@/assets', () => ({ MascotHappyIcon: () => null }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

const JOB = {
  position: 'FE',
  dday: 3,
  status: 'planned',
  questionCount: 2,
  isAdded: true,
} as const;
const JOBS: CoverLetterJob[] = [
  { ...JOB, jobId: 1, company: '당근' },
  { ...JOB, jobId: 2, company: '토스', status: 'document' },
];
const LETTERS: CoverLetter[] = [
  { id: 11, question: '지원 동기', answer: '첫 답변' },
  { id: 12, question: '협업 경험', answer: '둘째 답변' },
];

const renderScreen = (jobs = JOBS, letters = LETTERS) => {
  vi.spyOn(axiosInstance, 'get').mockImplementation(async (url) => ({
    data: { data: url === '/cover-letters' ? jobs : letters },
  }));
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const getScreen = (mode: 'visible' | 'hidden') => (
    <QueryClientProvider client={queryClient}>
      <Activity mode={mode}>
        <CoverLettersContainer />
      </Activity>
    </QueryClientProvider>
  );
  const { rerender } = render(getScreen('visible'));
  return { updateMode: (mode: 'visible' | 'hidden') => rerender(getScreen(mode)) };
};
const getJobPanel = () => within(screen.getByRole('navigation', { name: '공고' }));

describe('CoverLettersContainer', () => {
  // PC 와 모바일 버튼이 함께 그려져 이름이 같은 버튼은 첫 번째를 쓴다.
  let user: ReturnType<typeof userEvent.setup>;
  beforeEach(() => {
    user = userEvent.setup();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('문항은 모두 접힌 채로 시작하고, 펼친 뒤 나갔다 돌아와도 접혀 있다', async () => {
    // Next.js 는 나간 페이지를 Activity 로 숨겨 둔다.
    const { updateMode } = renderScreen(JOBS, [
      ...LETTERS,
      { id: 13, question: '포부', answer: '' },
    ]);
    const first = await screen.findByRole('button', { name: '지원 동기' });
    expect(screen.queryAllByRole('button', { expanded: true })).toHaveLength(0);

    await user.click(first);
    expect(screen.getByText('첫 답변')).toBeInTheDocument();

    updateMode('hidden');
    updateMode('visible');
    expect(screen.getByRole('button', { name: '지원 동기' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('작성 중에 다른 공고를 고르면 확인을 받고, 취소하면 쓰던 글을 남긴다', async () => {
    renderScreen();
    await user.click(await screen.findByRole('button', { name: '지원 동기' }));
    await user.click(screen.getByRole('button', { name: '수정' }));
    await user.type(screen.getByRole('textbox', { name: '답변' }), ' 추가');

    await user.click(getJobPanel().getByRole('button', { name: /토스/ }));
    await user.click(screen.getByRole('button', { name: '취소' }));
    expect(screen.getByRole('textbox', { name: '답변' })).toHaveValue('첫 답변 추가');

    await user.click(getJobPanel().getByRole('button', { name: /토스/ }));
    await user.click(screen.getByRole('button', { name: '나가기' }));
    expect(await screen.findByRole('heading', { name: /토스/ })).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: '답변' })).not.toBeInTheDocument();
  });

  it('저장에 실패하면 쓰던 새 문항을 남기고, 성공하면 닫는다', async () => {
    renderScreen();
    const post = vi.spyOn(axiosInstance, 'post').mockRejectedValueOnce(new Error('500'));
    await screen.findByText('지원 동기');
    await user.click(screen.getAllByRole('button', { name: '문항 추가' })[0]);
    await user.type(screen.getByRole('textbox', { name: '문항' }), '포부');
    await user.click(screen.getByRole('button', { name: '저장' }));

    await waitFor(() => expect(screen.getByRole('button', { name: '저장' })).toBeEnabled());
    expect(screen.getByRole('textbox', { name: '문항' })).toHaveValue('포부');

    post.mockResolvedValue({ data: { data: { id: 13, question: '포부', answer: '' } } });
    await user.click(screen.getByRole('button', { name: '저장' }));
    await waitFor(() => expect(screen.queryByRole('textbox', { name: '문항' })).toBeNull());
    expect(post).toHaveBeenLastCalledWith('/jobs/1/cover-letters', {
      question: '포부',
      answer: '',
    });
  });

  it('목록 아래의 + 버튼으로 새 문항을 쓰고, 쓰는 동안에는 숨긴다', async () => {
    renderScreen();
    await screen.findByText('지원 동기');
    const getAddButtons = () => screen.getAllByRole('button', { name: '문항 추가' });
    const count = getAddButtons().length;
    await user.click(getAddButtons().at(-1)!);

    expect(screen.getByRole('textbox', { name: '문항' })).toHaveFocus();
    expect(getAddButtons()).toHaveLength(count - 1);
  });

  it('접힌 문항의 답변과 전체 답변을 복사한다', async () => {
    renderScreen();
    await user.click(await screen.findByRole('button', { name: '2번 답변 복사' }));
    expect(await navigator.clipboard.readText()).toBe('둘째 답변');

    await user.click(screen.getAllByRole('button', { name: '전체 복사' })[0]);
    expect(await navigator.clipboard.readText()).toBe(
      '1. 지원 동기\n첫 답변\n\n2. 협업 경험\n둘째 답변',
    );
  });

  it('검색 결과가 없어도 열어 둔 자기소개서는 그대로 둔다', async () => {
    renderScreen();
    await screen.findByText('지원 동기');
    await user.type(screen.getByRole('textbox', { name: '공고 검색' }), '라인');

    // 입력하는 도중에는 띄우지 않고, 멈춘 뒤에 띄운다.
    expect(screen.queryByText(/검색 결과가 없어요/)).not.toBeInTheDocument();
    expect(await screen.findByText('‘라인’에 대한 검색 결과가 없어요')).toBeInTheDocument();
    expect(screen.getByText('지원 동기')).toBeInTheDocument();
  });

  it('지원한 공고에만 지원 완료·서류 합격·합격·불합격 배지를 보여 준다', async () => {
    const statuses = ['planned', 'closed', 'applied', 'second', 'final', 'rejected'] as const;
    renderScreen(statuses.map((status, i) => ({ ...JOB, jobId: i + 1, company: status, status })));
    await screen.findByText('지원 동기');

    const badges = getJobPanel()
      .getAllByRole('listitem')
      .map((item) => item.textContent.match(/지원 완료|서류 합격|불합격|합격/)?.[0]);
    expect(badges).toEqual([undefined, undefined, '지원 완료', '서류 합격', '합격', '불합격']);
  });

  it('지원 전인 공고를 모달에서 추가하고 뺀다', async () => {
    const jobs = [...JOBS, { ...JOB, jobId: 3, company: '라인', isAdded: false }].map((job) => ({
      ...job,
    }));
    renderScreen(jobs);
    const patch = vi.spyOn(axiosInstance, 'patch').mockImplementation(async () => {
      jobs[0].isAdded = false;
      jobs[2].isAdded = true;
      return { data: { data: null } };
    });
    await screen.findByText('지원 동기');
    expect(getJobPanel().queryByText('라인')).not.toBeInTheDocument();

    await user.click(getJobPanel().getByRole('button', { name: '공고 선택' }));
    const modal = within(screen.getByRole('dialog', { name: '공고 선택' }));
    // 지원한 토스는 나오지 않고, 이미 목록에 있는 당근은 체크돼 있다.
    expect(modal.getAllByRole('checkbox')).toHaveLength(2);
    expect(modal.getByRole('checkbox', { name: /당근/ })).toBeChecked();
    expect(modal.getByRole('button', { name: '저장' })).toBeDisabled();
    await user.click(modal.getByRole('checkbox', { name: /당근/ }));
    await user.click(modal.getByRole('checkbox', { name: /라인/ }));
    await user.click(modal.getByRole('button', { name: '저장' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(patch).toHaveBeenCalledWith('/cover-letters/jobs', { addedIds: [3], removedIds: [1] });
    expect(getJobPanel().getByText('라인')).toBeInTheDocument();
    expect(getJobPanel().queryByText('당근')).not.toBeInTheDocument();
  });

  it('문항을 쓰는 중인 공고는 빼지 못하고, 앞 순서의 공고를 추가해도 쓰던 글을 남긴다', async () => {
    const line = { ...JOB, jobId: 3, company: '라인', isAdded: false };
    renderScreen([line, ...JOBS]);
    vi.spyOn(axiosInstance, 'patch').mockImplementation(async () => {
      line.isAdded = true;
      return { data: { data: null } };
    });
    await screen.findByText('지원 동기');
    await user.click(screen.getAllByRole('button', { name: '문항 추가' })[0]);
    await user.type(screen.getByRole('textbox', { name: '문항' }), '포부');
    await user.click(getJobPanel().getByRole('button', { name: '공고 선택' }));
    expect(screen.getByRole('checkbox', { name: /당근/ })).toBeDisabled();

    const modal = within(screen.getByRole('dialog', { name: '공고 선택' }));
    await user.click(modal.getByRole('checkbox', { name: /라인/ }));
    await user.click(modal.getByRole('button', { name: '저장' }));
    expect(await getJobPanel().findByText('라인')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: '문항' })).toHaveValue('포부');
  });

  it('지원 전인 공고가 없으면 모달에 고를 공고가 없다고 알린다', async () => {
    renderScreen([JOBS[1]]);
    await screen.findByText('지원 동기');
    await user.click(getJobPanel().getByRole('button', { name: '공고 선택' }));
    expect(screen.getByText('추가할 수 있는 공고가 없어요')).toBeInTheDocument();
  });

  it('등록한 공고가 있는데 목록이 비었으면 그중에서 고르게 한다', async () => {
    renderScreen([{ ...JOB, jobId: 3, company: '라인', isAdded: false }]);
    await user.click(await screen.findByRole('button', { name: '공고 선택하기' }));
    expect(screen.getByRole('checkbox', { name: /라인/ })).toBeInTheDocument();
  });

  it('공고가 없으면 공고 추가로 안내한다', async () => {
    renderScreen([]);
    expect(await screen.findByRole('button', { name: '공고 추가하기' })).toBeInTheDocument();
  });

  it('문항이 없으면 전체 복사를 숨기고 문항 추가로 안내한다', async () => {
    renderScreen(JOBS, []);
    expect(await screen.findByRole('button', { name: '문항 추가하기' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '전체 복사' })).not.toBeInTheDocument();
  });
});
