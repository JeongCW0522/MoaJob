import { Controller, Get } from '@nestjs/common';
import { UserId } from '../../auth/decorators/auth.decorators.js';
import { UsersService } from '../services/users.service.js';

@Controller('me')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  async getProfile(@UserId() userId: number) {
    return { data: await this.users.getProfile(userId) };
  }
}
