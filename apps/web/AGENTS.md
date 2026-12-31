<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## 스택

- Next.js 16 App Router, React 19, React Compiler 켜짐(`next.config.ts`). `cacheComponents`, `partialPrefetching` 이 켜져 있다.
- 명령은 저장소 맨 위의 `AGENTS.md` 를 따른다. 이 앱만 돌릴 때는 `pnpm --filter web {스크립트}` 를 쓴다. 이 파일의 경로는 `apps/web` 기준이다.
- 서버 상태는 TanStack Query, 클라이언트 전역 상태가 꼭 필요할 때만 zustand를 쓴다. HTTP는 axios를 쓴다.
- Tailwind 4다. 설정 파일 없이 CSS의 `@theme` 으로 토큰을 정의한다.
- 아이콘은 lucide-react, SVG 에셋은 `@svgr/webpack` 으로 컴포넌트처럼 import 한다(`src/assets/index.ts` 에서 export).
- 테스트는 Vitest + Testing Library다.

## 폴더 구조

`src/app` 라우트. `(public)` 은 로그인 없이, `(protected)` 는 로그인 후 접근하는 화면이다. 헤더가 있는 화면은 그 안의 `(main)` 에 둔다. 전역 Provider는 `src/app/_providers` 에 둔다.

`src/features` 에는 도메인 기능별 코드를 `dash`, `login`, `mypage` 처럼 도메인마다 폴더로 나눠 둔다. 각 도메인 폴더 안에는 최소 다음 여덟 폴더를 둔다.

- `api/`: axios로 서버를 호출하는 함수
- `hooks/`: 그 함수를 감싼 React Query 훅(`useQuery`/`useMutation`)과 기능 전용 훅
- `components/`: 기능 화면과 그 하위 컴포넌트. `{기능}Container` 는 바로 아래에 두고, 하위 컴포넌트가 많으면 `list/`, `timeline/` 처럼 화면 영역별 폴더로 나눈다(`features/dash` 참고).
- `store/`: 이 기능의 zustand store
- `types/`: 서버 요청·응답과 도메인 모델을 포함한 이 기능의 모든 타입
- `mocks/`: 서버 API가 생기기 전까지 쓰는 이 기능의 목데이터
- `constants/`: 이 기능에서만 쓰는 상수
- `utils/`: 이 기능에서만 쓰는 함수

`src/shared` 에는 여러 기능이 같이 쓰는 코드를 둔다.

- `components/`: 컴포넌트마다 `Button/`, `Modal/`, `Input/` 처럼 폴더를 만든다.
- `layouts/`: Sidebar, AppHeader 같은 화면 틀
- `api/`, `hooks/`, `utils/`, `constants/`: 이름 그대로 쓴다. 여러 기능이 쓰는 조회(`getMyProfile`, `useMyProfile`)도 여기에 둔다.
- `lib/`: axios 인스턴스와 `cn` 같은 라이브러리 설정
- `types/`: 공통 응답 형식처럼 여러 기능이 쓰는 타입

`src/assets` 에는 폰트, 로고, 마스코트, 디자이너가 준 SVG·PNG를 둔다.

필요 없는 하위 폴더는 미리 만들지 않고 쓸 때 만든다. 상태관리 코드는 `shared` 가 아니라 그 상태를 쓰는 기능 도메인의 `store/` 에 둔다. 다른 기능의 내부 파일은 직접 가져다 쓰지 않고, 두 기능 이상이 쓰게 되면 `shared` 로 옮긴다. ESLint 가 이를 검사하며, 예외(`landing` 의 데모, `AddJobModal`)는 `eslint.config.mjs` 에 있다.

## 새 기능을 만드는 방식

- **서버 호출**. `features/{도메인}/api/` 에 axios 호출 함수를 두고, `hooks/` 에서 이 함수를 `useQuery`/`useMutation` 으로 감싼다. 변경이 성공하면 관련 쿼리를 `invalidateQueries` 한다.
- **타입**. 요청·응답·도메인 타입은 `api` 나 컴포넌트 파일에 두지 않고 `features/{도메인}/types/` 에 둔다. 여러 기능이 쓰는 타입은 `shared/types/` 에 둔다.
- **화면**. 페이지 파일(`page.tsx`)은 얇게 두고, 화면 내용은 `features/{도메인}/components` 에 만든다.
  - `layout.tsx` 와 `page.tsx` 는 서버 컴포넌트로 유지한다. 여기에 `'use client'` 를 붙이지 않는다.
  - `page.tsx` 아래 컴포넌트 묶음을 클라이언트 컴포넌트로 쓰려고 분리할 때는 이름 끝에 `Container` 를 붙인다(예: `ExampleContainer`). 이 컴포넌트 파일 맨 위에 `'use client'` 를 둔다.
- **세 가지 상태**. 데이터를 불러오는 화면은 로딩·빈 목록·실패를 모두 그린다. 세 상태 모두 Figma 시안이 있으니 시안대로 만든다.
- **변경 요청**. 요청 중에는 버튼을 `loading` 상태로 바꿔 중복 요청을 막고, 실패하면 시안의 에러 토스트로 서버 메시지를 보여 준다.
- **스타일**. 색·글자·간격·모서리·그림자는 `@theme` 토큰으로 쓴다(`src/app/styles` 의 `color.css`, `typography.css`, `scale.css`). 원색(primitive) 토큰은 직접 쓰지 않고 용도별(semantic) 토큰을 쓴다. 새 값은 토큰에 먼저 추가한다.
  - 글자는 `typo-{headline|title|subtitle|body|caption|small}-{bold|medium|regular}` 클래스로 쓴다. `text-body font-medium` 처럼 나눠 쓰면 행간이 빠진다.
  - Figma 변수는 그룹 이름에 맞는 접두사를 붙여 클래스로 쓴다. `action/*` → `bg-action-*`, `text/*` → `text-*`(`text-primary-default`), `border/*` → `border-*`(`border-input-focus`), `status/*` → `bg-status-*`·`text-status-*`, `surface/*` → `bg-surface-*`. `bg-[var(--action-primary-default)]` 처럼 CSS 변수로 쓰지 않는다. 이 변수는 CSS에 없어 색이 적용되지 않는다.
  - Tailwind 기본 색(`slate`, `gray`, `blue` 등)은 쓰지 않는다. 기존 코드에 남은 것은 그 화면을 고칠 때 토큰으로 바꾼다.
  - hover·pressed처럼 상호작용으로 색이나 배경이 바뀌는 요소에는 `transition` 클래스를 함께 붙인다.
  - 시안이 원색 변수(`Primary/500` 등)를 직접 쓰고 맞는 용도별 토큰이 없으면, 그 원색 토큰(`text-primary-500`)을 쓰고 사용자에게 알린다.
- **상태**. 서버 데이터는 React Query, 입력값은 `useState`, 화면을 넘나드는 전역 상태는 zustand로 다룬다. store 는 `useToastStore((state) => state.toasts)` 처럼 쓰는 값만 selector 로 구독한다.

## 공통 컴포넌트

- `shared/components/{컴포넌트}/` 폴더에 `{컴포넌트}.tsx` 를 두고, variant는 같은 파일에서 `cva` 로 정의한다.
- variant(크기, 종류, 상태)는 Figma 컴포넌트의 variant 속성과 같은 이름·같은 값으로 만든다. 예: Button의 `Style`, `Size`, `State`.
- props 타입은 `VariantProps<typeof buttonVariants>` 로 variant를 받고, 바깥에서 넘긴 `className` 은 `cn` 으로 마지막에 합쳐 덮어쓸 수 있게 한다.
- 시안에 없는 variant는 만들지 않는다.

## 코딩 컨벤션

- 함수는 React 컴포넌트를 포함해 모두 화살표 함수로 선언한다. IIFE는 쓰지 않는다.
- 조건부 클래스와 클래스 합치기는 인라인 삼항식 대신 `@/shared/lib` 의 `cn` 을 쓴다.
- 파일 하나에 컴포넌트 하나만 두고, 파일 이름을 컴포넌트 이름과 같게 한다. 작은 하위 컴포넌트도 파일을 나눈다.
- 컴포넌트 props는 컴포넌트 파일 안에 `interface` 로 선언하고 이름 끝에 `Props` 를 붙인다(`ButtonProps`). 그 밖의 타입은 `types` 폴더에 `type` 으로 선언한다.
- 함수 이름: 생성은 `create`, 변환·갱신은 `update`, 값 반환은 `get`, 삭제는 `delete`로 시작한다. 이벤트 핸들러는 `handle` + 이벤트 이름(`handleSubmit`).
- `src` 아래 파일은 `@/` 경로로 import 한다. 같은 폴더 안의 파일만 `./` 를 쓴다.

## 화면은 Figma를 그대로 옮긴다

시안 파일: Figma `vhUz8ABRoO3FIYUbM0RyJ3`. Screens 페이지에 화면별 섹션(로그인, 대시보드, 공고 추가, 공고 상세, 자기소개서, 면접 질문, 마이페이지, 예외)이 있고, Components 페이지에 디자인 시스템 컴포넌트가 있다.

- **수치**. 간격, 크기, 모서리, 글자 크기·굵기·행간, 색은 Figma에서 읽은 값을 쓴다. 디자인 시스템 변수(Primary/100–900, Status, Surface 등)는 토큰으로, 한 번만 쓰이는 값은 `p-[18px]` 처럼 정확한 값으로 쓴다.
- **글꼴**. Figma 시안의 Noto Sans KR은 대체 글꼴이다. 코드에서는 번들된 Pretendard JP(`--font-pretendard-jp`)를 쓴다.
- **아이콘과 이미지**. 시안의 아이콘은 lucide-react에서 같은 것을 찾고, 없으면 Figma에서 SVG를 받아 `src/assets` 에 넣는다. 로고와 마스코트도 SVG 에셋으로 쓴다. 이모지와 유니코드 기호는 아이콘 자리에 쓰지 않는다.
- **기업 로고 금지**. 공고 목록·상세 어디에도 기업 로고나 이니셜 마크를 넣지 않는다.
- **문구**. Figma 문구를 글자 그대로 쓴다. 시안에 없는 문구가 필요하면 짧은 평서문으로 쓰고 사용자에게 알린다.
- **장식**. 그라데이션, 그림자, 테두리, 애니메이션은 시안에 있는 것만 넣는다. 상호작용 상태 사이의 `transition` 은 예외로 항상 넣는다.
- **코드**. 쓰이는 컴포넌트와 옵션만 만든다. 주석은 이유를 적어야 하는 곳에 한 줄로 쓴다.

화면을 만든 뒤에는 시안과 나란히 놓고 1440px(로그인은 375px도) 폭에서 간격, 줄바꿈, 글자 굵기를 비교한다.

시안보다 코드에서 먼저 바꾼 UI 는 모양이 확정되면 `figma` 스킬로 시안에도 반영한다. Figma 를 먼저 고친 경우는 하지 않는다.

## 테스트

화면 스타일을 CSS 클래스 문자열로 검사하지 않는다. `cn` 이나 variant 처럼 클래스 조합 자체가 결과인 경우는 예외다.

## 완료 기준

`pnpm build`, `pnpm lint`, `pnpm test:run` 이 통과하고, 추가한 화면의 로딩·빈 목록·실패 상태가 시안과 같게 확인됐다. 검사를 생략할 수 있는 변경은 맨 위 `AGENTS.md` 의 완료 기준을 따른다.

## 범위

애니메이션과 새 상태관리 라이브러리 추가는 사용자가 결정했다고 말한 경우에만 한다. 서버 API가 아직 없어서 임시 데이터를 쓸 때는 컴포넌트 파일에 두지 않고 `features/{도메인}/mocks/` 에 두며, `// TODO(mock)` 주석을 달고 사용자에게 알린다.
