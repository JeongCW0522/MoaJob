import { Module } from '@nestjs/common';
import { JobQuestionsController } from '@/job-questions/controllers/job-questions.controller.js';
import { JobQuestionsService } from '@/job-questions/services/job-questions.service.js';

@Module({
  controllers: [JobQuestionsController],
  providers: [JobQuestionsService],
})
export class JobQuestionsModule {}
