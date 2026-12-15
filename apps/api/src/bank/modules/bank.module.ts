import { Module } from '@nestjs/common';
import { BankController } from '@/bank/controllers/bank.controller.js';
import { BankService } from '@/bank/services/bank.service.js';

@Module({
  controllers: [BankController],
  providers: [BankService],
})
export class BankModule {}
