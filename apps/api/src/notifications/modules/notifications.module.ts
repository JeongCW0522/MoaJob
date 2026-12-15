import { Module } from '@nestjs/common';
import { NotificationsController } from '@/notifications/controllers/notifications.controller.js';
import { NotificationsScheduler } from '@/notifications/services/notifications.scheduler.js';
import { NotificationsService } from '@/notifications/services/notifications.service.js';

@Module({
  controllers: [NotificationsController],
  providers: [NotificationsService, NotificationsScheduler],
})
export class NotificationsModule {}
