# 모아잡 백엔드 기능 명세서

웹(`apps/web`)의 화면·타입·목데이터(`features/*/types`, `features/*/mocks`)에서 뽑은 서버 기능 목록이다. 웹의 `// TODO(mock)` 자리를 이 API로 바꾸는 것이 목표다. API마다 요청·응답 모양과 화면별 호출 위치는 [`docs/api/`](api/README.md)에 있다.

API는 총 **37개**다.

| 영역 | 개수 |
|---|---|
| 1. 인증·회원 | 8 |
| 2. 공고 등록 | 2 |
| 3. 대시보드 | 2 |
| 4. 공고 상세 | 12 |
| 5. 면접 질문 은행 | 10 |
| 6. 알림 | 3 |

## 0. 공통

| 항목 | 내용 |
|---|---|
| 인증 | 카카오·구글 OAuth2. 웹은 `/oauth2/authorization/{kakao\|google}` 으로 보낸다. |
| 세션 | 액세스·리프레시 토큰을 HttpOnly 쿠키로 주고받는다. |
| 권한 | 모든 데이터는 본인 것만 읽고 쓴다. 남의 id면 404를 준다. |
| 응답 형식 | 성공은 `{ data }`, 실패는 `{ code, message }`. 웹은 실패 시 `message` 를 에러 토스트로 보여 준다. |
| 날짜 | `YYYY-MM-DD` 문자열. `dueDate: null` 은 상시 채용이다. |

## 1. 인증·회원 (8)

| 기능 | API | 비고 |
|---|---|---|
| 소셜 로그인 시작 | `GET /oauth2/authorization/{provider}` | |
| 소셜 로그인 콜백 | `GET /oauth2/callback/{provider}` | 처음 로그인하면 회원을 만든다. |
| 토큰 재발급 | `POST /auth/refresh` | |
| 로그아웃 | `POST /auth/logout` | |
| 내 프로필 | `GET /me` | `name, email, provider, joinedAt, jobCount, questionCount` |
| 알림 설정 조회 | `GET /me/notification-settings` | "마감 하루 전 알림", "마감 처리 알림" |
| 알림 설정 변경 | `PATCH /me/notification-settings` | |
| 회원 탈퇴 | `DELETE /me` | 공고·질문·질문 은행을 모두 지운다. |

## 2. 공고 등록 (2)

| 기능 | API | 비고 |
|---|---|---|
| 링크로 공고 미리보기 | `POST /jobs/preview { url }` | 결과는 `success`(크롤링 결과), `failed`(출처만), `duplicate`(이미 등록한 URL, `jobId`) 중 하나 |
| 공고 추가 | `POST /jobs` | `url, company, position, source, employmentType, dueDate` |

- 출처는 도메인으로 정한다: wanted → 원티드, saramin → 사람인, jobkorea → 잡코리아, 그 밖 → 자사 홈페이지.
- 크롤러는 사이트마다 따로 만든다. 처음에는 원티드만 지원하고, 나머지는 `failed` 를 돌려 사용자가 직접 입력하게 한다.
- 같은 사용자가 같은 URL을 두 번 등록할 수 없다(`(userId, url)` unique).

## 3. 대시보드 (2)

| 기능 | API | 비고 |
|---|---|---|
| 공고 목록 | `GET /jobs?filter=all\|passed\|rejected\|closed&q=` | 검색·필터. 각 공고에 `createdAt`(등록일)을 담는다. |
| 할 일 목록 | `GET /todos` | 아래 규칙으로 서버가 계산한다. 테이블은 두지 않는다. |

**`status` 는 저장하지 않고 계산한다.**

- `planned`: 지원 일자가 없다.
- `applied`: 지원했고 아직 합격한 단계가 없다.
- `document` / `assignment` / `first` / `final`: 마지막으로 합격한 단계.
- `rejected`: 어느 단계든 불합격.
- `closed`: 마감 처리됨.

**`dday`**: 마감일 − 오늘. 상시 채용이면 `null`, 지났으면 음수.

**할 일 생성 규칙**

- `deadline`: 마감이 다가오는데 아직 지원하지 않은 공고 (예: "마감 D-9 · 아직 지원하지 않았어요")
- `result`: 지원 후 N일(목데이터 기준 14일)이 지났는데 결과가 아직 대기인 공고
- `retro`: 최종 합격 또는 불합격인데 회고가 비어 있는 공고

**타임라인 캘린더**

대시보드 상단에 날짜를 가로로 놓고 공고를 막대로 그린다. 새 API는 두지 않고 `GET /jobs?filter=all` 결과를 웹에서 그린다. 기간 이동(이전·다음·오늘)도 웹에서만 처리한다.

- 막대는 등록일(`createdAt`)에서 시작해 마감일(`dueDate`)에 끝난다.
- 색: 진행 중, 마감 임박, 마감(마감 처리됐거나 합격·불합격으로 끝난 공고, 점선 막대) 세 가지로 나눈다.
- 막대를 누르면 공고 상세로 간다.

## 4. 공고 상세 (12)

| 기능 | API | 비고 |
|---|---|---|
| 상세 조회 | `GET /jobs/{id}` | `JobDetail` 과 `updatedAt`("자동 저장됨" 표시용). 면접 질문은 포함하지 않는다. |
| 기본 정보 수정 | `PATCH /jobs/{id}` | 회사명, 포지션, 출처, 고용 형태, 마감일, 지원 일자, 마감 여부 |
| 전형 결과 수정 | `PATCH /jobs/{id}/stages` | 5단계(서류, 과제·코테, 1차, 2차, 최종) × `Pending/Pass/Fail/None` |
| 회고 저장 | `PUT /jobs/{id}/retrospect` | |
| 공고 삭제 | `DELETE /jobs/{id}` | 바로 지운다(복구 없음). |
| 면접 질문 조회 | `GET /jobs/{id}/questions` | 웹 목데이터처럼 상세와 따로 받는다. |
| 면접 질문 추가 | `POST /jobs/{id}/questions` | `category(company/personality/tech), question, answer` |
| 면접 질문 수정 | `PATCH /jobs/{id}/questions/{qid}` | |
| 면접 질문 삭제 | `DELETE /jobs/{id}/questions/{qid}` | |
| 면접 질문 순서 변경 | `PUT /jobs/{id}/questions/order { ids[] }` | 웹의 dnd-kit 순서 바꾸기 |
| 질문 은행에서 가져오기 | `POST /jobs/{id}/questions/import { bankQuestionIds[], category }` | 질문을 복사해 넣는다. 질문 은행의 "공고로 보내기"도 이 API를 쓴다. |
| 질문 은행에 저장 | `POST /bank/questions/import { jobQuestionIds[], categoryId \| categoryName, withAnswer }` | 새 카테고리를 만들며 저장할 수 있다. |

- 공고 삭제의 "실행 취소"는 웹에서만 처리한다. 웹은 토스트가 사라진 뒤에 `DELETE` 를 보낸다.

## 5. 면접 질문 은행 (10)

| 기능 | API | 비고 |
|---|---|---|
| 카테고리 목록 | `GET /bank/categories` | |
| 카테고리 추가 | `POST /bank/categories` | |
| 카테고리 이름 변경 | `PATCH /bank/categories/{id}` | |
| 카테고리 삭제 | `DELETE /bank/categories/{id}` | 안의 질문을 어떻게 할지 정해야 한다. |
| 질문 목록 | `GET /bank/questions?categoryId=&q=` | 검색 |
| 질문 추가 | `POST /bank/questions` | |
| 질문 수정 | `PATCH /bank/questions/{id}` | |
| 질문 삭제 | `DELETE /bank/questions/{id}` | |
| 질문 순서 변경 | `PUT /bank/questions/order { ids[] }` | 웹의 dnd-kit 순서 바꾸기 |
| 공고별 질문 묶음 | `GET /jobs/questions` | "공고에서 가져오기"용. `{ id, company, position, questions[] }[]` |

## 6. 알림 (3)

| 기능 | API | 비고 |
|---|---|---|
| 알림 내역 | `GET /notifications` | 누르면 이동할 `jobId` 를 담는다. |
| 알림 하나 읽음 | `PATCH /notifications/{id}/read` | |
| 모두 읽음 | `PATCH /notifications/read-all` | |

**배치(크론, API 개수에 넣지 않음)**

- 자동 마감 처리: 매일 마감일이 지난 공고를 마감하고, "마감 처리 알림"을 켠 사용자에게 알린다.
- 마감 하루 전 알림: 아직 지원하지 않은 공고가 대상이다.
- 알림을 보내는 방식(이메일, 웹 푸시, 인앱)은 정하지 않았다.

## 7. 데이터 모델

```
User(id, provider, providerId, name, email, joinedAt, notifyDeadline, notifyClosed)
Job(id, userId, url, company, position, source, employmentType, dueDate, appliedDate,
    isClosed, retrospect, createdAt, updatedAt)  -- (userId, url) unique. createdAt 은 등록할 때 서버가 넣는다.
JobStage(jobId, stage, result)             -- 공고마다 5행
JobQuestion(id, jobId, category, question, answer, sortOrder)
BankCategory(id, userId, name)
BankQuestion(id, categoryId, question, answer, sortOrder)
Notification(id, userId, type, jobId, readAt, createdAt)
```

## 8. NestJS 모듈

| 모듈 | 담당 |
|---|---|
| `auth` | 카카오·구글 OAuth, JWT 쿠키 발급·재발급·로그아웃 |
| `users` | `/me`, 알림 설정, 탈퇴 |
| `jobs` | 공고 CRUD, 전형 결과, 회고, `status`·`dday` 계산 |
| `job-preview` | 링크 미리보기, 사이트별 크롤러, 중복 URL 확인 |
| `job-questions` | 공고 면접 질문 CRUD, 순서 변경, 질문 은행과 주고받기 |
| `bank` | 질문 은행 카테고리·질문 CRUD |
| `todos` | 할 일 계산 |
| `notifications` | `@nestjs/schedule` 크론(마감 처리, 하루 전 알림), 알림 내역 |

구현 순서: `auth` → `jobs` → `job-preview` → `job-questions` → `bank` → `todos` → `notifications`. 하나를 마칠 때마다 웹의 해당 목데이터를 axios 호출로 바꾼다.

## 정하지 않은 것

- 카테고리를 지울 때 안의 질문 처리(같이 삭제 / 미분류로 이동)
- 알림 전달 방식
- `result` 할 일의 기준 일수(목데이터는 14일)와 `deadline` 할 일의 기준(목데이터는 D-9)
- 타임라인의 마감 임박 기준(`deadline` 할 일과 같은 값을 쓸지)
- 타임라인에서 상시 채용(`dueDate: null`) 공고를 그리는 방법
- 2차 면접(`second`)까지 합격했을 때의 `status`. 웹의 `JobStatus` 에 `second` 가 없다.
