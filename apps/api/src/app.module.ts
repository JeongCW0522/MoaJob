import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from '@/auth/modules/auth.module.js';
import { BankModule } from '@/bank/modules/bank.module.js';
import { CommonExceptionFilter } from '@/common/filters/common-exception.filter.js';
import { CommonResponseInterceptor } from '@/common/interceptors/common-response.interceptor.js';
import { CoverLettersModule } from '@/cover-letters/modules/cover-letters.module.js';
import { JobPreviewModule } from '@/job-preview/modules/job-preview.module.js';
import { JobQuestionsModule } from '@/job-questions/modules/job-questions.module.js';
import { JobsModule } from '@/jobs/modules/jobs.module.js';
import { NotificationsModule } from '@/notifications/modules/notifications.module.js';
import { PrismaModule } from '@/prisma/prisma.module.js';
import { TodosModule } from '@/todos/modules/todos.module.js';
import { UsersModule } from '@/users/modules/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    UsersModule,
    JobsModule,
    JobPreviewModule,
    TodosModule,
    JobQuestionsModule,
    BankModule,
    CoverLettersModule,
    NotificationsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_INTERCEPTOR, useClass: CommonResponseInterceptor },
    { provide: APP_FILTER, useClass: CommonExceptionFilter },
  ],
})
export class AppModule {}
