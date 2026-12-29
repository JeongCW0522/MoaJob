import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  type NestInterceptor,
} from '@nestjs/common';
import { map } from 'rxjs';

// 컨트롤러는 data 에 들어갈 값만 돌려주면 된다. 모양은 docs/api/README.md 공통 규칙을 따른다.
// 리다이렉트처럼 @Res() 로 직접 응답하는 라우트는 Nest 가 이 값을 쓰지 않는다.
@Injectable()
export class CommonResponseInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler<unknown>) {
    return next.handle().pipe(
      map((data) => ({
        isSuccess: true,
        code: 'OK',
        message: '요청에 성공했어요',
        data: data ?? null,
      })),
    );
  }
}
