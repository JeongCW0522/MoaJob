# 모아잡 API

NestJS 12와 Prisma 7로 만든 모아잡의 서버입니다. DB는 Supabase PostgreSQL을 씁니다. 전체 구성과 구현 설명은 [맨 위 README](../../README.md)에 있습니다.

## 실행

`.env.example` 을 `.env` 로 복사해 값을 채운 뒤 저장소 맨 위에서 실행합니다.

```bash
pnpm install
pnpm --filter api exec prisma migrate deploy    # DB에 마이그레이션 적용
pnpm dev:api                                    # http://localhost:8000
pnpm --filter api test:run                      # 단위 테스트
pnpm --filter api test:e2e                      # e2e 테스트
```

스키마를 바꾸면 마이그레이션을 만듭니다.

```bash
pnpm --filter api exec prisma migrate dev --name {변경 이름}
```

## 문서

- [API 문서](../../docs/api/README.md): 요청·응답, 에러 코드
- [기능 명세](../../docs/api-spec.md): 계산 규칙, 데이터 모델
- [AGENTS.md](AGENTS.md): 폴더 구조와 코딩 규칙
