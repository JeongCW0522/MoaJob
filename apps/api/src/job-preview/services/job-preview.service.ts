import { Injectable, Logger } from '@nestjs/common';
import type { JobPreview } from '@/job-preview/types/job-preview.js';
import { fetchPage } from '@/job-preview/utils/fetch-page.js';
import { getSource, parseJob } from '@/job-preview/utils/parse-job.js';
import { PrismaService } from '@/prisma/prisma.service.js';

@Injectable()
export class JobPreviewService {
  private readonly logger = new Logger(JobPreviewService.name);

  constructor(private readonly prisma: PrismaService) {}

  async preview(userId: number, url: string): Promise<JobPreview> {
    const duplicate = await this.prisma.job.findUnique({
      where: { userId_url: { userId, url } },
      select: { id: true, company: true, position: true },
    });
    if (duplicate) {
      return {
        result: 'duplicate',
        jobId: duplicate.id,
        company: duplicate.company,
        position: duplicate.position,
      };
    }

    const { hostname } = new URL(url);
    const source = getSource(hostname);
    // 사이트가 막거나 느려도 에러가 아니라 failed 로 답해 사용자가 직접 입력하게 한다.
    const html = await fetchPage(url).catch((error: unknown) => {
      this.logger.warn(`공고 페이지를 읽지 못했어요: ${url} ${String(error)}`);
      return null;
    });
    const job = html && parseJob(hostname, html);
    if (html && !job) {
      this.logger.warn(`공고 정보를 찾지 못했어요: ${url} (${html.length}자)`);
    }
    return job ? { result: 'success', job: { ...job, source } } : { result: 'failed', source };
  }
}
