import { Controller, Delete, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { UserId } from '../../auth/decorators/auth.decorators.js';
import { REFRESH_COOKIE, refreshCookieOptions } from '../../auth/utils/refresh-cookie.js';
import { UsersService } from '../services/users.service.js';

@Controller('me')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  getProfile(@UserId() userId: number) {
    return this.users.getProfile(userId);
  }

  @Delete()
  async deleteAccount(@UserId() userId: number, @Res({ passthrough: true }) res: Response) {
    await this.users.deleteAccount(userId);
    res.clearCookie(REFRESH_COOKIE, refreshCookieOptions);
  }
}
