# 모아잡 API 명세

서버(`apps/api`, NestJS)가 웹(`apps/web`)에 주는 API를 도메인별로 정리한 문서다. 기능 목록, 데이터 모델, 계산 규칙(`status`, `dday`, 할 일)은 [`../api-spec.md`](../api-spec.md)에 있고, 이 폴더는 API마다 요청·응답 모양을 적는다.

| 문서 | 내용 | API 수 |
|---|---|---|
| [auth.md](auth.md) | 로그인, 토큰, 내 정보, 알림 설정, 탈퇴 | 8 |
| [jobs.md](jobs.md) | 공고 미리보기·추가, 공고 목록, 할 일, 공고 상세·수정·삭제 | 9 |
| [job-questions.md](job-questions.md) | 공고에 정리한 면접 질문 | 7 |
| [bank.md](bank.md) | 질문 은행 카테고리·질문, 공고에서 가져오기 | 10 |
| [notifications.md](notifications.md) | 알림 내역, 읽음 처리 | 3 |

## 공통 규칙

| 항목 | 내용 |
|---|---|
| 주소 | 웹은 API를 직접 부르지 않고 웹 주소의 `/api` 로 부른다(`GET /api/jobs`). Next.js `rewrites` 가 `/api` 를 떼고 API로 넘긴다: 개발은 `http://localhost:8000`, 배포는 AWS 주소. 그래서 API 서버 경로에는 접두사가 없고(`GET /jobs`), 이 문서의 엔드포인트도 서버 경로로 적는다. 소셜 로그인 `/oauth2/*` 만 `/api` 없이 같은 경로 그대로 넘긴다(카카오·구글에 등록하는 주소를 짧게 두려고). |
| 인증 | `Authorization: Bearer {accessToken}` 헤더. 액세스 토큰(JWT)은 `POST /auth/refresh` 응답 본문으로 받아 웹이 localStorage 에 둔다. 리프레시 토큰은 HttpOnly 쿠키라 웹이 읽지 못한다. `withCredentials: true` 는 `/auth/*` 요청에만 켠다. |
| 토큰 만료 | 401 `UNAUTHORIZED` 를 받으면 `POST /auth/refresh` 를 한 번 부르고 원래 요청을 다시 보낸다. 재발급도 401이면 세션 만료 모달을 띄우고, "다시 로그인" 을 누르면 localStorage 의 토큰을 지우고 `/login` 으로 보낸다. localStorage 에 토큰이 없었으면 모달 없이 바로 `/login` 으로 보낸다. 401이 동시에 여러 개 와도 재발급은 한 번만 부른다. |
| 권한 | 모든 데이터는 본인 것만 읽고 쓴다. 남의 id 는 404 `NOT_FOUND` 로 답한다(있는지조차 알리지 않는다). |
| 성공 응답 | `{ "isSuccess": true, "code": "OK", "message": "요청에 성공했어요", "data": ... }`. 돌려줄 것이 없으면 `"data": null` 이다(`204` 는 쓰지 않는다). 각 문서의 응답 예시는 `data` 만 적는다. 웹 타입은 `CommonResponse<T>`(`shared/types/commonResponse.ts`)다. |
| 실패 응답 | `{ "isSuccess": false, "code": "NOT_FOUND", "message": "공고를 찾을 수 없어요", "data": null }`. HTTP 상태 코드도 아래 표대로 준다. 웹은 `message` 를 에러 토스트로 그대로 보여 주므로 사용자가 읽을 문장으로 쓴다. |
| 날짜 | 날짜는 `YYYY-MM-DD`, 시각은 ISO 8601(`2026-12-07T09:30:00+09:00`). 화면용 문구(`12.06 (토)`, `방금 전`)는 웹이 만든다. |
| 상시 채용 | `dueDate: null` |

### 토큰 보관

XSS 와 CSRF 를 한쪽씩 막도록 두 토큰을 다른 곳에 둔다.

| 토큰 | 보관 | 보내는 법 | 막는 것 |
|---|---|---|---|
| 액세스(JWT, 15분) | 웹 localStorage | `Authorization: Bearer` 헤더 | 쿠키가 아니라 다른 사이트가 요청에 실어 보낼 수 없다(CSRF). |
| 리프레시(14일) | HttpOnly·Secure·`SameSite=Lax`·`Path=/api/auth` 쿠키 | 브라우저가 `/api/auth/*` 에만 자동으로 | 스크립트가 읽지 못한다(XSS). 다른 사이트가 `/auth/refresh` 를 부르게 해도 응답 본문의 새 토큰은 CORS 때문에 읽지 못한다. |

브라우저는 웹 주소(`moajob.vercel.app`, 개발은 `localhost:3000`)만 보고, API로 넘기는 일은 Vercel 이 한다. 그래서 쿠키는 웹 주소에 붙는 같은 사이트 쿠키라 `SameSite=Lax` 로 오가고, CORS 설정도 필요 없다. 쿠키 `Path` 는 브라우저가 보는 경로라 `/api/auth` 다. 웹이 API 주소(AWS)를 직접 부르면 다른 사이트라 쿠키가 막히므로 그렇게 부르지 않는다.

XSS 가 나면 localStorage 의 액세스 토큰은 읽힐 수 있다. 그래서 액세스 토큰 수명을 짧게 두고, 리프레시 토큰은 쓸 때마다 바꾼다([auth.md](auth.md#토큰-재발급)).

### 에러 코드

| HTTP | code | 언제 |
|---|---|---|
| 400 | `VALIDATION_ERROR` | 필수 값이 없거나 형식이 틀렸다. `message` 에 어떤 항목인지 쓴다. |
| 401 | `UNAUTHORIZED` | 로그인하지 않았거나 토큰이 만료됐다. |
| 404 | `NOT_FOUND` | 없거나 남의 데이터다. |
| 409 | `DUPLICATE_JOB` | 이미 등록한 공고 URL이다. |
| 409 | `DUPLICATE_CATEGORY` | 같은 이름의 질문 은행 카테고리가 있다. |
| 500 | `INTERNAL_ERROR` | 서버 오류. `message` 는 "잠시 후 다시 시도해주세요". |

## 전체 API

구현 칸은 서버를 만들면서 `완료` 로 바꾼다.

| 도메인 | 메서드 | 엔드포인트 | 설명 | 구현 |
|---|---|---|---|---|
| auth | GET | `/oauth2/authorization/{provider}` | 소셜 로그인 시작 | 완료 |
| auth | GET | `/oauth2/callback/{provider}` | 소셜 로그인 콜백 | 완료 |
| auth | POST | `/auth/refresh` | 토큰 재발급 | 완료 |
| auth | POST | `/auth/logout` | 로그아웃 | 완료 |
| auth | GET | `/me` | 내 정보 | 완료 |
| auth | GET | `/me/notification-settings` | 알림 설정 조회 | 완료 |
| auth | PATCH | `/me/notification-settings` | 알림 설정 변경 | 완료 |
| auth | DELETE | `/me` | 회원 탈퇴 | 완료 |
| jobs | POST | `/jobs/preview` | 링크로 공고 미리보기 | 미구현 |
| jobs | POST | `/jobs` | 공고 추가 | 미구현 |
| jobs | GET | `/jobs` | 공고 목록 | 미구현 |
| jobs | GET | `/todos` | 이번 주 할 일 | 미구현 |
| jobs | GET | `/jobs/{jobId}` | 공고 상세 | 미구현 |
| jobs | PATCH | `/jobs/{jobId}` | 기본 정보 수정 | 미구현 |
| jobs | PATCH | `/jobs/{jobId}/stages` | 전형 결과 수정 | 미구현 |
| jobs | PUT | `/jobs/{jobId}/retrospect` | 회고 저장 | 미구현 |
| jobs | DELETE | `/jobs/{jobId}` | 공고 삭제 | 미구현 |
| job-questions | GET | `/jobs/{jobId}/questions` | 공고 면접 질문 목록 | 미구현 |
| job-questions | POST | `/jobs/{jobId}/questions` | 질문 추가 | 미구현 |
| job-questions | PATCH | `/jobs/{jobId}/questions/{questionId}` | 질문 수정 | 미구현 |
| job-questions | DELETE | `/jobs/{jobId}/questions/{questionId}` | 질문 삭제 | 미구현 |
| job-questions | PUT | `/jobs/{jobId}/questions/order` | 질문 순서 변경 | 미구현 |
| job-questions | POST | `/jobs/{jobId}/questions/import` | 질문 은행에서 가져오기 | 미구현 |
| job-questions | POST | `/bank/questions/import` | 공고 질문을 질문 은행에 저장 | 미구현 |
| bank | GET | `/bank/categories` | 카테고리 목록 | 미구현 |
| bank | POST | `/bank/categories` | 카테고리 추가 | 미구현 |
| bank | PATCH | `/bank/categories/{categoryId}` | 카테고리 이름 변경 | 미구현 |
| bank | DELETE | `/bank/categories/{categoryId}` | 카테고리 삭제 | 미구현 |
| bank | GET | `/bank/questions` | 질문 목록 | 미구현 |
| bank | POST | `/bank/questions` | 질문 추가 | 미구현 |
| bank | PATCH | `/bank/questions/{questionId}` | 질문 수정 | 미구현 |
| bank | DELETE | `/bank/questions/{questionId}` | 질문 삭제 | 미구현 |
| bank | PUT | `/bank/questions/order` | 질문 순서 변경 | 미구현 |
| bank | GET | `/jobs/questions` | 공고별 질문 묶음 | 미구현 |
| notifications | GET | `/notifications` | 알림 내역 | 미구현 |
| notifications | PATCH | `/notifications/{notificationId}/read` | 알림 하나 읽음 | 미구현 |
| notifications | PATCH | `/notifications/read-all` | 모두 읽음 | 미구현 |

`POST /bank/questions/import` 는 공고 상세 화면에서 부르므로 [job-questions.md](job-questions.md)에 적었다.

## 화면별로 부르는 API

웹에서 목데이터를 API로 바꿀 때 보는 표다. "웹 파일" 은 지금 `// TODO(mock)` 이 있는 자리다. 경로는 `apps/web/src` 기준이다.

### 공통 헤더 (로그인 뒤 모든 화면)

| 언제 | API | 웹 파일 |
|---|---|---|
| 화면을 열 때 | `GET /me` → 프로필 버튼의 이름 | 연결 완료(`shared/hooks/useMyProfile.ts`) |
| 화면을 열 때 | `GET /notifications` → 종 아이콘의 안 읽은 수, 알림 패널 | `shared/layouts/Header.tsx`, `shared/constants/mockNotifications.ts` |
| 알림 하나를 누를 때 | `PATCH /notifications/{id}/read` 후 `/jobs/{jobId}` 로 이동 | `shared/layouts/Header.tsx`, `shared/components/Notification/NotificationPanel.tsx` |
| "모두 읽음" 을 누를 때 | `PATCH /notifications/read-all` | `shared/layouts/Header.tsx` |
| 프로필 메뉴 "로그아웃" | `POST /auth/logout` 후 `/login` | 연결 완료(`shared/hooks/useLogout.ts`) |
| 앱을 열었는데 localStorage 에 토큰이 없을 때 | `POST /auth/refresh` → 받은 `accessToken` 저장 | axios 인스턴스(아직 없음. `shared/lib` 에 만든다) |
| 아무 요청이 401일 때 | `POST /auth/refresh` 후 다시 요청 | axios 인스턴스 |

### 로그인 `/login`

| 언제 | API | 웹 파일 |
|---|---|---|
| 카카오·구글 버튼 | 이 브라우저에서 약관에 동의한 적이 없으면 `/login/agree` 에서 먼저 동의를 받는다(API 없음, localStorage `policyAgreed`). 그다음 브라우저를 `GET /oauth2/authorization/{kakao\|google}` 로 보낸다(axios 아님). 로그인이 끝나면 서버가 `/login/callback` 으로 돌려보내고, 그 화면이 `POST /auth/refresh` 로 토큰을 받아 `/` 로 간다. | `features/login/api/getOAuthLoginUrl.ts`, `features/login/components/PolicyAgreeContainer.tsx`, `features/login/components/LoginCallbackContainer.tsx` |

### 대시보드 `/`

| 언제 | API | 웹 파일 |
|---|---|---|
| 화면을 열 때 | `GET /jobs` → Hero, 타임라인, 필터 탭 개수, 공고 목록 | `features/dash/mocks/mockJobs.ts`, `DashboardContainer.tsx` |
| 화면을 열 때 | `GET /todos` → 이번 주 할 일 | `features/dash/mocks/mockTodos.ts` |
| 할 일을 누를 때 | 없음. `/jobs/{id}` 로 이동 | `features/dash/components/todo/TodoPanel.tsx` |
| 공고 삭제 토스트가 사라질 때 | `DELETE /jobs/{jobId}` (실행 취소를 누르면 부르지 않는다) | `DashboardContainer.tsx` |
| "공고 추가" 모달 | 아래 "공고 추가 모달" | |

- 필터 탭 개수를 세려면 전체 목록이 필요하다. 그래서 `GET /jobs` 를 필터 없이 한 번 부르고 필터·검색·정렬은 웹에서 한다. `filter`·`q` 파라미터는 목록이 커질 때 쓴다.

### 공고 추가 모달 (대시보드 위)

| 언제 | API | 웹 파일 |
|---|---|---|
| "불러오기" | `POST /jobs/preview` → 결과로 안내 배너와 입력값을 채운다 | `features/job-create/hooks/useJobPreview.ts`, `mocks/mockJobCreate.ts` |
| "추가하기" | `POST /jobs` 성공 후 `GET /jobs`·`GET /todos` 를 invalidate | `features/job-create/hooks/useCreateJob.ts` |

### 공고 상세 `/jobs/[jobId]`

| 언제 | API | 웹 파일 |
|---|---|---|
| 화면을 열 때 | `GET /jobs/{jobId}` → 헤더, 기본 정보, 전형 단계, 회고 | `features/job-detail/mocks/mockJobDetail.ts`, `JobDetailContainer.tsx` |
| 화면을 열 때 | `GET /jobs/{jobId}/questions` → 면접 질문 카드 | `components/questions/QuestionsCard.tsx` |
| 기본 정보를 고칠 때 | `PATCH /jobs/{jobId}` | `components/info/JobInfoCard.tsx` |
| 전형 결과를 고칠 때 | `PATCH /jobs/{jobId}/stages` | `components/stage/StageCard.tsx` |
| 회고를 쓸 때 | `PUT /jobs/{jobId}/retrospect` (저장 시점은 웹이 정한다) | `components/retro/RetroCard.tsx` |
| "자동 저장됨 · 방금 전" | 마지막으로 받은 `updatedAt` 으로 표시 | `components/header/JobDetailTopRow.tsx` |
| 공고 삭제 | `DELETE /jobs/{jobId}` 후 `/` | `JobDetailContainer.tsx` |
| 질문 추가·수정·삭제 | `POST`·`PATCH`·`DELETE /jobs/{jobId}/questions/...` | `components/questions/QuestionsCard.tsx` |
| 질문 끌어서 순서 바꾸기 | `PUT /jobs/{jobId}/questions/order` | `components/questions/QuestionsCard.tsx` |
| "질문 은행에서 가져오기" 모달 | `GET /bank/categories`, `GET /bank/questions` 로 고르고 `POST /jobs/{jobId}/questions/import` | `components/bank/ImportFromBankForm.tsx`, `mocks/mockQuestionBank.ts` |
| "질문 은행에 저장" 모달 | `GET /bank/categories` 로 고르고 `POST /bank/questions/import` | `components/bank/SaveToBankForm.tsx` |

### 면접 질문 `/questions`

| 언제 | API | 웹 파일 |
|---|---|---|
| 화면을 열 때 | `GET /bank/categories`, `GET /bank/questions` | `features/questions/mocks/mockQuestionBank.ts`, `QuestionsContainer.tsx` |
| 카테고리 추가·이름 변경·삭제 | `POST`·`PATCH`·`DELETE /bank/categories/...` | `components/category/CategoryFormModal.tsx`, `CategoryPanel.tsx` |
| 질문 추가·수정·삭제 | `POST`·`PATCH`·`DELETE /bank/questions/...` | `components/list/QuestionPanel.tsx` |
| 질문 끌어서 순서 바꾸기 | `PUT /bank/questions/order` | `components/list/QuestionPanel.tsx` |
| "공고에서 가져오기" 모달 | `GET /jobs/questions` 로 고르고 `POST /bank/questions/import` | `components/posting/ImportFromPostingForm.tsx`, `mocks/mockPostings.ts` |
| 질문의 "공고로 보내기" 모달 | `GET /jobs` 로 공고를 고르고 `POST /jobs/{jobId}/questions/import` | `components/posting/SendToJobForm.tsx` |

### 마이페이지 `/mypage`

| 언제 | API | 웹 파일 |
|---|---|---|
| 화면을 열 때 | `GET /me` → 계정 카드 | 연결 완료(`shared/hooks/useMyProfile.ts`) |
| 화면을 열 때 | `GET /me/notification-settings` | 연결 완료(`hooks/useNotificationSettings.ts`) |
| 알림 스위치를 바꿀 때 | `PATCH /me/notification-settings` | 연결 완료(`hooks/useUpdateNotificationSettings.ts`) |
| "로그아웃" | `POST /auth/logout` 후 `/login` | 연결 완료(`shared/hooks/useLogout.ts`) |
| "회원 탈퇴" 확인 | `DELETE /me` 후 `/login` | 연결 완료(`hooks/useDeleteAccount.ts`) |
| 약관·개인정보 처리방침 | 없음. 웹의 상수(`shared/constants/policies.ts`) | |

## 웹 타입과 응답

응답 필드 이름은 웹 타입과 같다. 서버를 만들 때 이 타입을 기준으로 맞춘다.

| 응답 | 웹 타입 |
|---|---|
| 공고 목록의 한 항목 | `Job` (`features/dash/types/job.ts`) |
| 할 일 | `Todo` (`features/dash/types/todo.ts`) |
| 미리보기 결과 | `JobPreview` (`features/job-create/types/jobCreate.ts`) |
| 공고 추가 요청 | `CreateJobRequest` (같은 파일) |
| 공고 상세 | `JobDetail` (`features/job-detail/types/jobDetail.ts`), 단 `updatedAt` 추가 |
| 공고 면접 질문 | `JobQuestion` (`shared/types/question.ts`) |
| 질문 은행 | `BankCategory`, `BankQuestion` (`shared/types/questionBank.ts`) |
| 공고별 질문 묶음 | `Posting` (`features/questions/types/questions.ts`) |
| 내 정보 | `MyProfile` (`shared/types/myProfile.ts`) |
| 알림 설정 | `NotificationSettings` (`features/mypage/types/notificationSettings.ts`) |
| 알림 | `Notification` (`shared/types/notification.ts`), 단 `time` 대신 `createdAt`, `jobId` 추가 |

웹 타입과 다른 곳:

- `Job.dueDate`: 목데이터는 `12.06 (토)` 같은 화면용 문자열이지만 API는 `YYYY-MM-DD` 를 준다. 웹이 `getDateLabel` 로 바꿔 보여 준다.
- `Notification.time`: API는 `createdAt` 을 주고, 웹이 "방금 전·2시간 전" 으로 바꾼다. 누르면 이동할 `jobId` 도 준다.
- `JobDetail.updatedAt`: "자동 저장됨" 표시에 쓰려고 API에만 있다. 웹 타입에 추가한다.
