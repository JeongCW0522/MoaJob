import { Module } from '@nestjs/common';
import { JobPreviewController } from '@/job-preview/controllers/job-preview.controller.js';
import { JobPreviewService } from '@/job-preview/services/job-preview.service.js';

@Module({
  controllers: [JobPreviewController],
  providers: [JobPreviewService],
})
export class JobPreviewModule {}
