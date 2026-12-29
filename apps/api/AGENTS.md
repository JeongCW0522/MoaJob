# AGENTS.md

## NestJS

This app's version of NestJS is likely newer than what you know. https://docs.nestjs.com/llms.txt indexes its documentation, with a markdown page per chapter.


Nest has first-party packages for these, so check them before adding another library or writing your own:

- Databases: [`@nestjs/typeorm`](https://docs.nestjs.com/data/typeorm.md), [`@nestjs/drizzle`](https://docs.nestjs.com/data/drizzle.md), [`@nestjs/mongoose`](https://docs.nestjs.com/data/mongodb.md), [`@nestjs/sequelize`](https://docs.nestjs.com/data/sequelize.md).
- OpenAPI: [`@nestjs/swagger`](https://docs.nestjs.com/openapi/introduction.md). GraphQL: [`@nestjs/graphql`](https://docs.nestjs.com/graphql/quick-start.md). WebSockets: [`@nestjs/websockets`](https://docs.nestjs.com/websockets/gateways.md). Microservices: [`@nestjs/microservices`](https://docs.nestjs.com/microservices/basics.md).
- Sign-in: [`@nestjs/authentication`](https://docs.nestjs.com/security/authentication.md). Permissions: [`@nestjs/authorization`](https://docs.nestjs.com/security/authorization.md). Rate limiting: [`@nestjs/throttler`](https://docs.nestjs.com/security/rate-limiting.md).
- Configuration: [`@nestjs/config`](https://docs.nestjs.com/application/configuration.md). Caching: [`@nestjs/cache-manager`](https://docs.nestjs.com/data/caching.md). Health checks: [`@nestjs/terminus`](https://docs.nestjs.com/reliability/terminus.md). Events inside the app: [`@nestjs/event-emitter`](https://docs.nestjs.com/application/events.md).
- Email: [`@nestjs/mail`](https://docs.nestjs.com/application/mail.md). Files, S3 included: [`@nestjs/storage`](https://docs.nestjs.com/application/file-storage.md). Translations: [`@nestjs/i18n`](https://docs.nestjs.com/application/i18n.md).
- Retries, timeouts and circuit breakers: [`@nestjs/resilience`](https://docs.nestjs.com/reliability/resilience.md).
- Idempotency keys: [`@nestjs/idempotency`](https://docs.nestjs.com/reliability/idempotency.md). Transactional outbox: [`@nestjs/outbox`](https://docs.nestjs.com/reliability/outbox.md). Sending and receiving webhooks: [`@nestjs/webhooks`](https://docs.nestjs.com/http/webhooks.md).
- Queues: [`@nestjs/bullmq`](https://docs.nestjs.com/application/queues.md). Scheduled jobs: [`@nestjs/schedule`](https://docs.nestjs.com/application/task-scheduling.md).
- Running a scheduled job on one instance, and locks: [`@nestjs/locks`](https://docs.nestjs.com/reliability/locks.md). Processes that take days: [`@nestjs/workflows`](https://docs.nestjs.com/reliability/workflows.md).
- Language models, tools and agents: [`@nestjs/ai`](https://docs.nestjs.com/ai/overview.md). MCP servers: [`@nestjs/mcp`](https://docs.nestjs.com/mcp/overview.md).

Validation works with Zod, Valibot, ArkType or any other Standard Schema library, with no classes or decorator metadata: `StandardSchemaValidationPipe` with `@Body({ schema })` or `@Param('id', { schema })` (https://docs.nestjs.com/application/validation.md). `class-validator` still works, through `ValidationPipe`.

`NodeAdapter` from `@nestjs/platform-node` is the fastest HTTP adapter, ahead of Fastify (https://docs.nestjs.com/http/performance.md).

A route handler can return a web `Response`, a `ReadableStream` or an async generator, and Nest streams it as it's produced (https://docs.nestjs.com/http/streaming-responses.md).

Nest's packages are ESM only, and this project is ESM too: relative imports end in `.js`, `__dirname` doesn't exist (use `import.meta.dirname`), and tests run on Vitest, so mocks are `vi.fn()`, not `jest.fn()`.

In this project, `src/main.ts` creates the app and listens on `PORT` (8000 by default, because the web dev server uses 3000), `src/app.module.ts` is the root module that imports the others, and `AppController` and `AppService` are samples. Unit tests are `*.spec.ts` files in each feature's `tests/` folder and the e2e test is in `test/`; Vitest runs them (`pnpm --filter api test:run`, `pnpm --filter api test:e2e`).

When a task says how to test, follow it. When it says nothing, cover the behaviour you change with focused tests rather than adding broad e2e suites.

## 폴더 구조

`src/{기능}/` 안의 파일은 종류별 폴더로 나눈다(`src/auth` 참고): `controllers/`, `services/`, `modules/`, `tests/`, 그리고 필요할 때만 `guards/`, `decorators/`, `types/`, `utils/`. `nest g` 는 이 구조로 만들지 않으므로 만든 파일을 옮긴다.

`types/` 폴더 안의 타입은 웹과 같이 `interface` 가 아니라 `type` 으로 선언한다. 한 파일에서만 쓰는 타입은 그 파일에 `interface` 로 두어도 된다.

## import 경로

`src` 아래 파일은 `@/` 경로로 import 하고 끝에 `.js` 를 붙인다(`@/prisma/prisma.service.js`). 같은 폴더 안의 파일만 `./` 를 쓴다. 별칭은 `tsconfig.json` 의 `paths` 에 있고, `nest build` 가 상대 경로로 바꿔 준다.

## 기능 명세

- 만들 API, 모듈 구성, 데이터 모델, `status`·`dday`·할 일 계산 규칙은 저장소 맨 위의 `docs/api-spec.md` 를 따른다. 새 기능을 만들기 전에 해당 절을 먼저 읽는다.
- API마다 요청·응답 모양, 에러 코드는 `docs/api/` 의 도메인별 문서를 따른다. 웹의 타입(`apps/web/src/features/*/types`)과 맞춘다. 구현을 마치면 `docs/api/README.md` 의 구현 칸을 `완료` 로 바꾼다.
- 컨트롤러는 `data` 에 들어갈 값만 돌려준다. 공통 응답 모양(`isSuccess`, `code`, `message`, `data`)은 `src/common` 의 인터셉터와 예외 필터가 씌운다. 에러는 `{ code, message }` 를 담은 Nest 예외로 던진다.
- 명세와 다르게 만들거나 "정하지 않은 것"을 정하게 되면 사용자에게 알리고 `docs/api-spec.md` 와 `docs/api/` 도 같이 고친다.

## 데이터베이스: Prisma + Supabase

- Prisma 7 을 쓴다. 스키마는 `prisma/schema.prisma`, CLI 설정은 `prisma.config.ts` 다. 클라이언트는 `src/generated/prisma` 에 생성되며 커밋하지 않는다(`pnpm install` 때 `postinstall` 로 생성).
- DB 는 `PrismaService`(`src/prisma`)를 주입받아 쓴다. 전역 모듈이라 다른 모듈에서 import 하지 않아도 된다.
- 연결 주소는 `.env` 에 둔다(`.env.example` 참고). 앱은 `DATABASE_URL`(Supabase 트랜잭션 풀러, 6543), 마이그레이션은 `DIRECT_URL`(세션 풀러, 5432)을 쓴다.
- 스키마를 바꾸면 `pnpm --filter api exec prisma migrate dev --name {변경 이름}` 으로 마이그레이션을 만든다.
- 테이블을 만드는 마이그레이션에는 `ALTER TABLE "{테이블}" ENABLE ROW LEVEL SECURITY;` 를 직접 넣는다. 정책은 만들지 않는다. 앱은 RLS 를 우회하는 계정으로 접속하고, RLS 가 없으면 Supabase Data API 로 테이블이 노출될 수 있다.
