import type { PrismaService } from '@/prisma/prisma.service.js';
import { NotificationsScheduler } from '@/notifications/services/notifications.scheduler.js';

describe('NotificationsScheduler', () => {
  const updateManyAndReturn = vi.fn();
  const findMany = vi.fn();
  const createMany = vi.fn();
  const deleteMany = vi.fn();
  const deleteTokens = vi.fn();
  const tx = { job: { updateManyAndReturn, findMany }, notification: { createMany, deleteMany } };
  const prisma = {
    ...tx,
    refreshToken: { deleteMany: deleteTokens },
    $transaction: (run: (client: typeof tx) => unknown) => run(tx),
  };
  const scheduler = new NotificationsScheduler(prisma as unknown as PrismaService);

  beforeEach(() => {
    vi.clearAllMocks();
    createMany.mockResolvedValue({ count: 0 });
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());

  it('한국 날짜로 마감일이 지난 공고를 닫고, 알림을 켠 회원에게만 알린다', async () => {
    // 한국 12-15 00:00
    vi.setSystemTime('2026-12-14T15:00:00Z');
    const dueDate = new Date('2026-12-14');
    updateManyAndReturn.mockResolvedValue([
      { id: 1, userId: 7, dueDate, user: { notifyClosed: true } },
      { id: 2, userId: 8, dueDate, user: { notifyClosed: false } },
    ]);

    await scheduler.closeJobs();

    expect(updateManyAndReturn.mock.calls[0][0]).toMatchObject({
      where: { isClosed: false, dueDate: { lt: new Date('2026-12-15') } },
      data: { isClosed: true },
    });
    expect(createMany).toHaveBeenCalledExactlyOnceWith({
      data: [{ type: 'closed', jobId: 1, userId: 7, dueDate }],
      skipDuplicates: true,
    });
    expect(deleteMany).toHaveBeenCalledWith({
      where: { createdAt: { lt: new Date('2026-11-14T15:00:00Z') } },
    });
    // 쓴 토큰이라도 만료 전이면 지우지 않는다.
    expect(deleteTokens).toHaveBeenCalledExactlyOnceWith({
      where: { expiresAt: { lte: new Date('2026-12-14T15:00:00Z') } },
    });
  });

  it('내일 마감인데 지원하지 않은 공고를 알린다', async () => {
    // 한국 12-15 09:00
    vi.setSystemTime('2026-12-15T00:00:00Z');
    findMany.mockResolvedValue([{ id: 3, userId: 7 }]);

    await scheduler.notifyDeadlines();

    const dueDate = new Date('2026-12-16');
    expect(findMany.mock.calls[0][0]).toMatchObject({
      where: { dueDate, appliedDate: null, isClosed: false, user: { notifyDeadline: true } },
    });
    expect(createMany).toHaveBeenCalledExactlyOnceWith({
      data: [{ type: 'deadline', jobId: 3, userId: 7, dueDate }],
      skipDuplicates: true,
    });
  });
});
