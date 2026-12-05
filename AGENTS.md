## 모노레포

pnpm workspace 로 앱과 공유 패키지를 한 저장소에 둔다.

- `apps/web`: Next.js 웹. 규칙은 `apps/web/AGENTS.md` 에 있다.
- `apps/api`: NestJS 서버(Prisma, Supabase). 규칙은 `apps/api/AGENTS.md` 에 있다. 맨 위에서 `pnpm dev:api` 로 띄운다(포트 4000).
- `apps/*`: 실행하거나 배포하는 앱. `packages/*`: 여러 앱이 같이 쓰는 코드.

각 앱의 규칙은 그 앱 폴더의 `AGENTS.md` 에 두고, 여기에는 모든 앱에 해당하는 규칙만 둔다.

## 명령

- 설치는 저장소 맨 위에서 `pnpm install` 한 번만 한다. lockfile 은 맨 위의 `pnpm-lock.yaml` 하나다.
- 맨 위에서 `pnpm dev` 는 웹을 띄우고, `pnpm build`, `pnpm lint`, `pnpm test:run` 은 모든 패키지에 실행한다.
- 한 패키지만 실행할 때는 `pnpm --filter {패키지 이름} {스크립트}` 를 쓴다.

## 의존성과 공유 코드

- 의존성은 그것을 쓰는 앱·패키지의 `package.json` 에 추가한다(`pnpm --filter web add {패키지}`). 맨 위 `package.json` 에는 앱 의존성을 넣지 않는다.
- 두 앱 이상이 쓰게 된 코드는 `packages/` 아래 패키지로 옮기고 `workspace:*` 로 연결한다.

## 완료 기준

맨 위에서 `pnpm build`, `pnpm lint`, `pnpm test:run` 이 통과하고, 각 앱의 `AGENTS.md` 에 적힌 완료 기준을 지킨다.
