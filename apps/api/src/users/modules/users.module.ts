import { Module } from '@nestjs/common';
import { UsersController } from '@/users/controllers/users.controller.js';
import { UsersService } from '@/users/services/users.service.js';

@Module({
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
