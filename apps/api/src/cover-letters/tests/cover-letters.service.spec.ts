import { CoverLettersService } from '@/cover-letters/services/cover-letters.service.js';
import type { PrismaService } from '@/prisma/prisma.service.js';

describe('CoverLettersService', () => {
  const job = { findFirst: vi.fn(), findMany: vi.fn(), count: vi.fn() };
  const coverLetter = {
    findMany: vi.fn(),
    aggregate: vi.fn(),
    create: vi.fn(),
    deleteMany: vi.fn(),
  };
  const executeRaw = vi.fn();
  const service = new CoverLettersService({
    job,
    coverLetter,
    $executeRaw: executeRaw,
  } as unknown as PrismaService);

  beforeEach(() => {
    vi.resetAllMocks();
    job.findFirst.mockResolvedValue({ id: 1 });
  });

  it('공고 목록에 지원 상태와 문항 수를 담고, 지원했거나 직접 빼지 않았으면 isAdded 다', async () => {
    const base = {
      company: '토스',
      position: 'FE',
      dueDate: null,
      appliedDate: null,
      isClosed: false,
      isCoverLetterAdded: false,
    };
    const empty = { stages: [], _count: { coverLetters: 0 } };
    job.findMany.mockResolvedValue([
      {
        ...base,
        id: 2,
        stages: [{ stage: 'document', result: 'Pass' }],
        _count: { coverLetters: 3 },
      },
      { ...base, ...empty, id: 1 },
      { ...base, ...empty, id: 3, isClosed: true },
      { ...base, ...empty, id: 4, isCoverLetterAdded: true },
      { ...base, ...empty, id: 5, _count: { coverLetters: 1 } },
      { ...base, ...empty, id: 6, appliedDate: new Date() },
    ]);

    const common = { company: '토스', position: 'FE', dday: null };
    expect(await service.findJobs(7)).toEqual([
      { ...common, jobId: 2, status: 'document', questionCount: 3, isAdded: true },
      { ...common, jobId: 1, status: 'planned', questionCount: 0, isAdded: false },
      { ...common, jobId: 3, status: 'closed', questionCount: 0, isAdded: false },
      { ...common, jobId: 4, status: 'planned', questionCount: 0, isAdded: true },
      { ...common, jobId: 5, status: 'planned', questionCount: 1, isAdded: false },
      { ...common, jobId: 6, status: 'applied', questionCount: 0, isAdded: true },
    ]);
  });

  it('공고를 목록에 넣고 빼며, 남의 공고가 섞이면 404 이고 아무것도 바꾸지 않는다', async () => {
    job.count.mockResolvedValue(1);
    await expect(service.updateJobs(7, [1], [2])).rejects.toMatchObject({ status: 404 });
    expect(executeRaw).not.toHaveBeenCalled();

    job.count.mockResolvedValue(2);
    await service.updateJobs(7, [1], [2]);
    expect(job.count).toHaveBeenLastCalledWith({ where: { id: { in: [1, 2] }, userId: 7 } });
    expect(executeRaw.mock.calls[0].slice(1)).toEqual([[1], [1, 2], 7]);
  });

  it.each([
    [null, 1],
    [4, 5],
  ])('새 문항은 맨 아래에 넣는다(가장 큰 순서 %s → %s)', async (max, sortOrder) => {
    coverLetter.aggregate.mockResolvedValue({ _max: { sortOrder: max } });

    await service.create(7, 1, { question: 'q', answer: '' });

    expect(coverLetter.create.mock.calls[0][0].data).toEqual({
      jobId: 1,
      question: 'q',
      answer: '',
      sortOrder,
    });
  });

  it('순서는 공고의 문항 전체를 보낼 때만 바꾼다', async () => {
    coverLetter.findMany.mockResolvedValue([{ id: 1 }, { id: 2 }]);

    for (const ids of [[1], [1, 3], [1, 2, 3]]) {
      await expect(service.updateOrder(7, 1, ids)).rejects.toMatchObject({ status: 400 });
    }
    expect(executeRaw).not.toHaveBeenCalled();

    await service.updateOrder(7, 1, [2, 1]);
    expect(executeRaw).toHaveBeenCalledOnce();
  });

  it('남의 공고면 404 이고 아무것도 읽거나 바꾸지 않는다', async () => {
    job.findFirst.mockResolvedValue(null);

    for (const run of [
      () => service.findAll(7, 1),
      () => service.create(7, 1, { question: 'q', answer: '' }),
      () => service.updateOrder(7, 1, [1]),
    ]) {
      await expect(run()).rejects.toMatchObject({ status: 404 });
    }
    expect(coverLetter.findMany).not.toHaveBeenCalled();
    expect(coverLetter.create).not.toHaveBeenCalled();
    expect(executeRaw).not.toHaveBeenCalled();
  });

  it('지운 문항이 없으면 404 를 준다', async () => {
    coverLetter.deleteMany.mockResolvedValue({ count: 0 });
    await expect(service.remove(7, 1, 9)).rejects.toMatchObject({ status: 404 });
  });
});
