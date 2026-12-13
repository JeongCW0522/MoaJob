import { Module } from '@nestjs/common';
import { JobsController } from '@/jobs/controllers/jobs.controller.js';
import { JobsService } from '@/jobs/services/jobs.service.js';

@Module({
  controllers: [JobsController],
  providers: [JobsService],
})
export class JobsModule {}
