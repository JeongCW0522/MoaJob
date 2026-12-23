import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { JobPreview } from '@/job-preview/types/job-preview.js';
import { fetchJobkoreaRelay, fetchPage } from '@/job-preview/utils/fetch-page.js';
import { getJobkoreaId, getSource, parseJob } from '@/job-preview/utils/parse-job.js';
import { PrismaService } from '@/prisma/prisma.service.js';

@Injectable()
export class JobPreviewService {
  private readonly logger = new Logger(JobPreviewService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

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
    const html = await this.getHtml(url).catch((error: unknown) => {
      this.logger.warn(`공고 페이지를 읽지 못했어요: ${url} ${String(error)}`);
      return null;
    });
    const job = html && parseJob(hostname, html);
    if (html && !job) {
      this.logger.warn(`공고 정보를 찾지 못했어요: ${url} (${html.length}자)`);
    }
    return job ? { result: 'success', job: { ...job, source } } : { result: 'failed', source };
  }

  // RELAY_KEY 가 없는 로컬에서는 잡코리아도 직접 읽는다.
  private getHtml(url: string) {
    const jobkoreaId = getJobkoreaId(url);
    const relayKey = this.config.get<string>('RELAY_KEY');
    return jobkoreaId && relayKey
      ? fetchJobkoreaRelay(jobkoreaId, this.config.getOrThrow('WEB_URL'), relayKey)
      : fetchPage(url);
  }
}
