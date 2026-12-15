import { Module } from '@nestjs/common';
import { TodosController } from '@/todos/controllers/todos.controller.js';
import { TodosService } from '@/todos/services/todos.service.js';

@Module({
  controllers: [TodosController],
  providers: [TodosService],
})
export class TodosModule {}
