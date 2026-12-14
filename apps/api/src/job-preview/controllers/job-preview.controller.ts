import { BadRequestException, Body, Controller, HttpCode, Post } from '@nestjs/common';
import { UserId } from '@/auth/decorators/auth.decorators.js';
import { JobPreviewService } from '@/job-preview/services/job-preview.service.js';

const isWebUrl = (value: unknown): value is string =>
  typeof value === 'string' && URL.canParse(value) && /^https?:$/.test(new URL(value).protocol);

@Controller('jobs')
export class JobPreviewController {
  constructor(private readonly jobPreview: JobPreviewService) {}

  @Post('preview')
  @HttpCode(200)
  preview(@UserId() userId: number, @Body() body?: { url?: unknown }) {
    const url = typeof body?.url === 'string' ? body.url.trim() : undefined;
    if (!isWebUrl(url)) {
      throw new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: '공고 링크를 확인해주세요',
      });
    }
    return this.jobPreview.preview(userId, url);
  }
}
