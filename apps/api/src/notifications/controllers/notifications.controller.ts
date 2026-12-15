import { Controller, Get, Param, Patch } from '@nestjs/common';
import { UserId } from '@/auth/decorators/auth.decorators.js';
import { toId } from '@/common/utils/validation.js';
import { NotificationsService } from '@/notifications/services/notifications.service.js';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  findAll(@UserId() userId: number) {
    return this.notifications.findAll(userId);
  }

  @Patch('read-all')
  readAll(@UserId() userId: number) {
    return this.notifications.readAll(userId);
  }

  @Patch(':notificationId/read')
  read(@UserId() userId: number, @Param('notificationId') notificationId: string) {
    return this.notifications.read(userId, toId(notificationId));
  }
}
