# 모아잡 (MoaJob)

여러 채용 사이트에 흩어진 공고를 한곳에 모아 마감일, 전형 결과, 면접 질문, 회고까지 관리하는 서비스입니다.

## 주요 기능

| 화면 | 기능 |
|---|---|
| 로그인 | 카카오·구글 소셜 로그인 |
| 공고 추가 | 링크를 붙여넣으면 회사명, 포지션, 고용 형태, 마감일을 자동으로 채움. 이미 등록한 공고면 알려 줌 |
| 대시보드 | 공고 목록(검색·필터·정렬), 공고 기간을 보여 주는 타임라인, 할 일 |
| 공고 상세 | 기본 정보, 5단계 전형 결과(서류 → 과제·코테 → 1차 → 2차 → 최종), 공고별 면접 질문, 회고. 입력하면 자동 저장 |
| 면접 질문 | 카테고리별 질문 은행. 끌어서 순서를 바꾸고, 공고와 질문을 서로 복사 |
| 자기소개서 | 공고별 지원서 문항과 답변 정리, 공백 포함·제외 글자 수, 답변 복사와 전체 복사 |
| 알림 | 마감 하루 전 알림, 마감 처리 알림(앱 안에서만) |
| 마이페이지 | 내 정보, 알림 설정, 로그아웃, 회원 탈퇴 |

## 기술 스택

| 영역 | 기술 |
|---|---|
| 공통 | TypeScript, pnpm workspace, Vitest |
| 웹 | Next.js 16(App Router), React 19 + React Compiler, TanStack Query, zustand, axios, Tailwind CSS 4, Radix UI, vaul, dnd-kit |
| API | NestJS 12, Prisma 7, JWT, `@nestjs/schedule` |
| DB | PostgreSQL(Supabase) |
| 배포 대상 | 웹은 Vercel, API는 Render |

## 구성

```mermaid
flowchart LR
  B[브라우저] -->|화면, /api/*, /oauth2/*| W[웹<br/>Next.js]
  W -->|rewrites| A[API<br/>NestJS]
  A -->|Prisma| D[(PostgreSQL<br/>Supabase)]
  A --> O[카카오·구글 로그인]
  A --> S[채용 공고 페이지]
```

브라우저는 웹 주소 하나만 봅니다. `/api/*` 와 `/oauth2/*` 요청은 Next.js `rewrites` 가 API 서버로 넘깁니다. 그래서 CORS 설정이 필요 없고, 웹과 API의 배포 주소가 달라도 리프레시 쿠키를 같은 사이트 쿠키(`SameSite=Lax`)로 쓸 수 있습니다.

### 폴더 구조

```
moajob
├─ apps
│  ├─ web                  Next.js 웹
│  │  └─ src
│  │     ├─ app            라우트. (public)은 로그인 전, (protected)는 로그인 후 화면
│  │     ├─ features       기능별 코드: cover-letters, dash, job-create, job-detail, login, mypage, questions
│  │     ├─ shared         여러 기능이 같이 쓰는 컴포넌트, 훅, API 함수, 타입
│  │     └─ assets         폰트, SVG
│  └─ api                  NestJS 서버
│     ├─ prisma            DB 스키마와 마이그레이션
│     └─ src               기능별 모듈: auth, users, jobs, job-preview, job-questions, bank, cover-letters, todos, notifications
└─ docs                    기능 명세와 API 문서
```

- **웹**: `page.tsx` 는 얇은 서버 컴포넌트로 두고, 화면은 `features/{기능}/components` 의 `{기능}Container` 에서 만듭니다. 서버 호출은 `api/`(axios 함수) → `hooks/`(TanStack Query 훅) → 컴포넌트 순서로 이어집니다. 다른 기능의 내부 파일은 직접 쓰지 않고, 둘 이상이 쓰면 `shared` 로 옮깁니다.
- **API**: 기능마다 모듈을 하나씩 두고, 그 안을 `controllers/`, `services/`, `modules/`, `tests/` 로 나눕니다.

### 데이터 모델

```mermaid
erDiagram
  User ||--o{ RefreshToken : ""
  User ||--o{ Job : ""
  User ||--o{ BankCategory : ""
  User ||--o{ Notification : ""
  Job ||--|{ JobStage : "전형 5단계"
  Job ||--o{ JobQuestion : "면접 질문"
  Job ||--o{ CoverLetter : "자기소개서"
  Job ||--o{ Notification : ""
  BankCategory ||--o{ BankQuestion : "질문 은행"
```

모든 관계에 `onDelete: Cascade` 를 걸어, 공고를 지우거나 탈퇴하면 딸린 데이터도 함께 지워집니다. 전체 스키마는 [schema.prisma](apps/api/prisma/schema.prisma)에 있습니다.

## 구현 내용

### 로그인과 토큰

1. 웹이 `/oauth2/authorization/{kakao|google}` 로 보내면 API가 `state` 쿠키를 심고 소셜 로그인 화면으로 넘깁니다. 콜백에서 `state` 를 비교해 CSRF를 막습니다.
2. 로그인이 끝나면 API가 리프레시 토큰을 쿠키로 심고 `/login/callback` 으로 보냅니다. 웹은 `/api/auth/refresh` 를 불러 액세스 토큰을 받습니다.

| 토큰 | 수명 | 보관 |
|---|---|---|
| 액세스(JWT) | 15분 | localStorage. `Authorization: Bearer` 헤더로 보냄 |
| 리프레시 | 14일 | HttpOnly 쿠키. DB에는 SHA-256 해시만 저장 |

- **교체와 탈취 감지**: 리프레시 토큰은 한 번 쓰면 새것으로 바뀝니다. 이미 쓴 토큰이 다시 오면 탈취로 보고 그 사용자의 토큰을 모두 지웁니다.
- **동시 재발급**: 401이 한꺼번에 여러 개 와도 axios 인터셉터가 재발급 요청을 하나로 합친 뒤 원래 요청을 다시 보냅니다. 재발급도 401이면 세션 만료 모달을 띄웁니다.
- **기본 보호**: JWT 가드를 전역으로 걸어 모든 API가 기본으로 로그인을 요구합니다. 공개할 것만 `@Public()` 을 붙입니다. 남의 데이터를 요청하면 404로 답해 있는지조차 알리지 않습니다.

### 링크로 공고 불러오기

- 페이지의 구조화 데이터(JSON-LD `JobPosting`)를 먼저 읽습니다. 없으면 사람인·랠릿은 전용 파서로, 그 밖의 회사 홈페이지는 메타 태그로 읽습니다.
- 회사명이나 포지션을 읽지 못하면 에러 대신 `failed` 로 답해 사용자가 직접 입력하게 합니다.
- 사용자가 준 주소를 서버가 호출하므로 사설망·localhost·클라우드 메타데이터 주소를 막습니다(SSRF). 리디렉션할 때마다 다시 검사하고, 응답 크기와 시간도 제한합니다.

### 공고 상태와 할 일

상태, D-day, 할 일은 DB에 저장하지 않고 조회할 때 계산합니다. 원본 값과 어긋날 일이 없습니다.

- **상태**: 불합격 → 마지막 합격 단계 → 지원 완료 → 마감 → 지원 예정 순서로 먼저 해당하는 것을 씁니다. 지원한 공고는 마감된 뒤에도 전형 상태가 그대로 보입니다.
- **할 일**: 마감이 7일 이내인데 지원하지 않은 공고, 지원 후 14일이 지났는데 결과가 대기인 공고, 전형이 끝났는데 회고가 없는 공고를 보여 줍니다.
- 날짜는 서버 시간대와 상관없이 한국 시간으로 계산합니다.

### 자동 저장과 화면 반영

- 공고 상세는 입력을 0.8초 멈추거나 칸을 벗어나면 저장합니다. 화면을 먼저 바꾸고(낙관적 업데이트), 같은 공고의 저장 요청은 하나씩 순서대로 보내 앞선 값이 나중 값을 덮지 않게 합니다.
- 대시보드의 공고 삭제는 토스트가 사라진 뒤에 서버로 보냅니다. 그 전에 "실행 취소"를 누르면 요청 자체를 보내지 않습니다.
- 질문 순서는 놓는 즉시 화면에 반영하고, 저장에 실패하면 서버의 순서로 되돌립니다.

### 마감 처리와 알림

API 서버 안의 크론이 한국 시간 기준으로 실행됩니다.

| 시각 | 하는 일 |
|---|---|
| 매일 0시 | 마감일이 지난 공고 마감 처리와 알림, 30일 지난 알림과 만료된 리프레시 토큰 삭제 |
| 매일 9시 | 마감이 하루 남았고 아직 지원하지 않은 공고 알림 |

알림에 `(공고, 종류, 마감일)` unique를 걸어 크론이 두 번 돌아도 같은 알림은 하나만 생깁니다. 크론이 서버 안에서 돌기 때문에 이 시각에 서버가 켜져 있어야 합니다.

### 공통 응답

성공과 실패 모두 같은 모양으로 답합니다. 컨트롤러는 `data` 값만 돌려주고, 나머지는 인터셉터와 예외 필터가 씌웁니다. 웹은 실패했을 때 `message` 를 토스트로 보여 줍니다.

```json
{ "isSuccess": true, "code": "OK", "message": "요청에 성공했어요", "data": {} }
```

## 실행 방법

Node.js 22.12 이상(22.x) 또는 24, pnpm 10, PostgreSQL(Supabase) 프로젝트가 필요합니다.

1. 저장소 맨 위에서 의존성을 설치합니다. Prisma 클라이언트도 이때 생성됩니다.

   ```bash
   pnpm install
   ```

2. `apps/api/.env.example` 을 `apps/api/.env` 로, `apps/web/.env.example` 을 `apps/web/.env` 로 복사하고 값을 채웁니다. 각 값을 얻는 곳은 예시 파일의 주석에 있습니다. 카카오·구글 콘솔에는 Redirect URI로 `http://localhost:3000/oauth2/callback/kakao` 와 `http://localhost:3000/oauth2/callback/google` 을 등록합니다.

3. DB에 테이블을 만듭니다.

   ```bash
   pnpm --filter api exec prisma migrate deploy
   ```

   `User`, `RefreshToken`, `_prisma_migrations` 테이블의 RLS는 마이그레이션에 없으므로, 새 Supabase 프로젝트라면 대시보드에서 직접 켭니다.

4. 터미널 두 개에서 API와 웹을 각각 띄우고 http://localhost:3000 을 엽니다.

   ```bash
   pnpm dev:api   # http://localhost:8000
   pnpm dev       # http://localhost:3000
   ```

### 명령

| 명령 | 하는 일 |
|---|---|
| `pnpm build` | 웹과 API 빌드 |
| `pnpm lint` | 웹과 API 린트 |
| `pnpm format` | 코드 포맷 정리(`pnpm format:check` 는 검사만) |
| `pnpm test:run` | 웹과 API 단위 테스트 |
| `pnpm --filter api test:e2e` | API e2e 테스트(`apps/api/.env` 필요) |

## 문서

- [기능 명세](docs/api-spec.md): 기능 목록, 계산 규칙, 데이터 모델
- [API 문서](docs/api/README.md): API별 요청·응답, 에러 코드, 화면별 호출 위치
- [웹 README](apps/web/README.md), [API README](apps/api/README.md)
