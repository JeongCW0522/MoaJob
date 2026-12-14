import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from '@/auth/modules/auth.module.js';
import { CommonExceptionFilter } from '@/common/filters/common-exception.filter.js';
import { CommonResponseInterceptor } from '@/common/interceptors/common-response.interceptor.js';
import { JobPreviewModule } from '@/job-preview/modules/job-preview.module.js';
import { JobsModule } from '@/jobs/modules/jobs.module.js';
import { PrismaModule } from '@/prisma/prisma.module.js';
import { UsersModule } from '@/users/modules/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    JobsModule,
    JobPreviewModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_INTERCEPTOR, useClass: CommonResponseInterceptor },
    { provide: APP_FILTER, useClass: CommonExceptionFilter },
  ],
})
export class AppModule {}
