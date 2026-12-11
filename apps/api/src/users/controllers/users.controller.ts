import { BadRequestException, Body, Controller, Delete, Get, Patch, Res } from '@nestjs/common';
import type { Response } from 'express';
import { UserId } from '../../auth/decorators/auth.decorators.js';
import { REFRESH_COOKIE, refreshCookieOptions } from '../../auth/utils/refresh-cookie.js';
import { UsersService } from '../services/users.service.js';

const isOptionalBoolean = (value: unknown): value is boolean | undefined =>
  value === undefined || typeof value === 'boolean';

const invalidSetting = (label: string) =>
  new BadRequestException({
    code: 'VALIDATION_ERROR',
    message: `${label} 설정 값이 올바르지 않아요`,
  });

@Controller('me')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  getProfile(@UserId() userId: number) {
    return this.users.getProfile(userId);
  }

  @Get('notification-settings')
  getNotificationSettings(@UserId() userId: number) {
    return this.users.getNotificationSettings(userId);
  }

  @Patch('notification-settings')
  updateNotificationSettings(
    @UserId() userId: number,
    // 본문 없이 부르면 undefined 다.
    @Body() body?: { notifyDeadline?: unknown; notifyClosed?: unknown },
  ) {
    const { notifyDeadline, notifyClosed } = body ?? {};
    if (!isOptionalBoolean(notifyDeadline)) throw invalidSetting('마감 하루 전 알림');
    if (!isOptionalBoolean(notifyClosed)) throw invalidSetting('마감 처리 알림');

    return this.users.updateNotificationSettings(userId, { notifyDeadline, notifyClosed });
  }

  @Delete()
  async deleteAccount(@UserId() userId: number, @Res({ passthrough: true }) res: Response) {
    await this.users.deleteAccount(userId);
    res.clearCookie(REFRESH_COOKIE, refreshCookieOptions);
  }
}
