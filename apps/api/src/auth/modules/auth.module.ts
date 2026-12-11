import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from '@/auth/controllers/auth.controller.js';
import { AuthService } from '@/auth/services/auth.service.js';
import { GoogleService } from '@/auth/services/google.service.js';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard.js';
import { KakaoService } from '@/auth/services/kakao.service.js';

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: '15m' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    KakaoService,
    GoogleService,
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AuthModule {}
