import { Controller, Get } from '@nestjs/common';
import { UserId } from '@/auth/decorators/auth.decorators.js';
import { TodosService } from '@/todos/services/todos.service.js';

@Controller('todos')
export class TodosController {
  constructor(private readonly todos: TodosService) {}

  @Get()
  findAll(@UserId() userId: number) {
    return this.todos.findAll(userId);
  }
}
