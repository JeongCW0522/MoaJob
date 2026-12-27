import { Module } from '@nestjs/common';
import { CoverLettersController } from '@/cover-letters/controllers/cover-letters.controller.js';
import { CoverLettersService } from '@/cover-letters/services/cover-letters.service.js';

@Module({
  controllers: [CoverLettersController],
  providers: [CoverLettersService],
})
export class CoverLettersModule {}
