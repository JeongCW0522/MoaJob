# 모아잡 백엔드 기능 명세서

웹(`apps/web`)의 화면과 타입(`features/*/types`)에서 뽑은 서버 기능 목록이다. API마다 요청·응답 모양과 화면별 호출 위치는 [`docs/api/`](api/README.md)에 있다.

API는 총 **44개**다. 모두 구현했다.

| 영역 | 개수 |
|---|---|
| 1. 인증·회원 | 8 |
| 2. 공고 등록 | 2 |
| 3. 대시보드 | 2 |
| 4. 공고 상세 | 12 |
| 5. 면접 질문 은행 | 10 |
| 6. 자기소개서 | 7 |
| 7. 알림 | 3 |

## 0. 공통

| 항목 | 내용 |
|---|---|
| 인증 | 카카오·구글 OAuth2. 웹은 `/oauth2/authorization/{kakao\|google}` 으로 보낸다. |
| 세션 | 액세스 토큰(JWT, 15분)은 응답 본문으로 주고 웹이 localStorage 에 두고 `Authorization: Bearer` 로 보낸다. 리프레시 토큰(14일)은 HttpOnly 쿠키로만 주고받는다. 웹은 Vercel(`moajob.app`), API는 Render 에 배포한다. 웹이 `/api/*` 를 API로 넘겨(Next.js `rewrites`) 브라우저에는 웹 주소 하나만 보이므로 쿠키를 `SameSite=Lax` 로 쓴다. |
| 권한 | 모든 데이터는 본인 것만 읽고 쓴다. 남의 id면 404를 준다. |
| 응답 형식 | 성공·실패 모두 `{ isSuccess, code, message, data }`(`docs/api/README.md` 공통 규칙). 웹은 실패 시 `message` 를 에러 토스트로 보여 준다. |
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
| 회원 탈퇴 | `DELETE /me` | 공고·질문·질문 은행·자기소개서를 모두 지운다. |

## 2. 공고 등록 (2)

| 기능 | API | 비고 |
|---|---|---|
| 링크로 공고 미리보기 | `POST /jobs/preview { url }` | 결과는 `success`(크롤링 결과), `failed`(출처만), `duplicate`(이미 등록한 URL, `jobId`) 중 하나 |
| 공고 추가 | `POST /jobs` | `url, company, position, source, employmentType, dueDate` |

- 출처는 도메인으로 정한다: wanted → 원티드, saramin → 사람인, jobkorea → 잡코리아, linkareer → 링커리어, 그 밖 → 자사 홈페이지. `인턴십`·`기타` 는 도메인으로 정하지 않고 사용자가 출처를 직접 고른다.
- 크롤러는 원티드, 사람인, 잡코리아, 링커리어마다 따로 만든다. 자사 홈페이지는 사이트마다 구조가 달라 공통 크롤러 하나로 페이지의 구조화 데이터(JSON-LD `JobPosting`)와 메타 태그(`og:title` 등)에서 읽는다.
- 읽지 못한 칸만 `null` 로 두고, 회사명·포지션도 못 읽으면 `failed` 를 돌려 사용자가 직접 입력하게 한다.
- 같은 사용자가 같은 URL을 두 번 등록할 수 없다(`(userId, url)` unique).

## 3. 대시보드 (3)

| 기능 | API | 비고 |
|---|---|---|
| 공고 목록 | `GET /jobs?filter=all\|passed\|rejected\|closed&q=` | 검색·필터. 각 공고에 `createdAt`(등록일), `appliedDate`(지원일), `isClosed`(마감 처리 여부)를 담는다. |
| 공고 순서 변경 | `PUT /jobs/order { ids[] }` | 웹의 dnd-kit 순서 바꾸기 |
| 할 일 목록 | `GET /todos` | 아래 규칙으로 서버가 계산한다. 테이블은 두지 않는다. |

**정렬(웹에서 처리)**

- **기본순**: 사용자가 끌어서 정한 순서. 새 공고는 맨 위에 온다. 옮긴 적이 없으면 최근 등록한 순서와 같다. 목록형과 카드형 모두에서 옮길 수 있다.
- **마감 임박순**: 마감이 가까운 순서. 상시 채용과 마감이 지난 공고는 뒤로 보낸다. 순서를 바꿀 수 없어 손잡이를 숨기고, 정해 둔 기본순은 그대로 둔다.
- 필터나 검색 중에 옮겨도 가려진 공고끼리의 순서는 지킨다.
- 자기소개서의 공고 목록과 "공고에서 가져오기" 모달도 기본순을 따른다.

**`status` 는 저장하지 않고 계산한다.**

- `planned`: 지원 일자가 없다.
- `applied`: 지원했고 아직 합격한 단계가 없다.
- `document` / `assignment` / `first` / `second` / `final`: 마지막으로 합격한 단계.
- `rejected`: 어느 단계든 불합격.
- `closed`: 지원하지 않은 채 마감 처리됨.
- 여러 개에 해당하면 `rejected` → 마지막 합격 단계 → `applied` → `closed` → `planned` 순서로 앞의 것을 쓴다. 전형은 보통 마감 뒤에 진행되므로, 지원했거나 합격한 공고는 마감 처리해도 그 상태가 그대로 보인다.
- `filter=closed` 와 목록의 회색 표시도 `status` 를 따라 지원하지 않고 마감된 공고에만 적용한다. 타임라인의 마감 색은 마감 처리 여부(`isClosed`)를 따른다.

**`dday`**: 마감일 − 오늘(한국 날짜). 상시 채용이면 `null`, 지났으면 음수.

**할 일 생성 규칙**

- `deadline`: 마감이 7일 이내(D-7 ~ D-0)인데 아직 지원하지 않은 공고 (예: "마감 D-6 · 아직 지원하지 않았어요")
- `result`: 지원 후 14일이 지났는데 결과가 아직 대기인 공고
- `retro`: 최종 합격 또는 불합격인데 회고가 비어 있는 공고

**타임라인 캘린더**

대시보드 상단에 날짜를 가로로 놓고 공고를 막대로 그린다. 새 API는 두지 않고 `GET /jobs?filter=all` 결과를 웹에서 그린다. 기간 이동(이전·다음·오늘)도 웹에서만 처리한다.

- 막대는 등록일(`createdAt`)에서 시작해 마감일(`dueDate`)에 끝난다.
- 상시 채용(`dueDate: null`)은 지원일(`appliedDate`)에 끝난다. 아직 지원하지 않았으면 보이는 기간 끝까지 그린다.
- 색: 진행 중, 마감 임박(D-3 이내, 할 일의 D-7 과 따로 둔다), 마감(마감 처리됐거나 합격·불합격으로 끝난 공고, 점선 막대) 세 가지로 나눈다.
- 막대를 누르면 공고 상세로 간다.

## 4. 공고 상세 (12)

| 기능 | API | 비고 |
|---|---|---|
| 상세 조회 | `GET /jobs/{id}` | `JobDetail` 과 `updatedAt`("자동 저장됨" 표시용). 면접 질문은 포함하지 않는다. |
| 기본 정보 수정 | `PATCH /jobs/{id}` | 회사명, 포지션, 출처, 고용 형태, 마감일, 지원 일자, 마감 여부 |
| 전형 결과 수정 | `PATCH /jobs/{id}/stages` | 5단계(서류, 과제·코테, 1차, 2차, 최종) × `Pending/Pass/Fail/None` |
| 회고 저장 | `PUT /jobs/{id}/retrospect` | |
| 공고 삭제 | `DELETE /jobs/{id}` | 바로 지운다(복구 없음). |
| 면접 질문 조회 | `GET /jobs/{id}/questions` | 상세와 따로 받는다. |
| 면접 질문 추가 | `POST /jobs/{id}/questions` | `category(company/personality/tech/resume), question, answer` |
| 면접 질문 수정 | `PATCH /jobs/{id}/questions/{qid}` | |
| 면접 질문 삭제 | `DELETE /jobs/{id}/questions/{qid}` | |
| 면접 질문 순서 변경 | `PUT /jobs/{id}/questions/order { ids[] }` | 웹의 dnd-kit 순서 바꾸기 |
| 질문 은행에서 가져오기 | `POST /jobs/{id}/questions/import { bankQuestionIds[], category }` | 질문을 복사해 넣는다. 질문 은행의 "공고로 보내기"도 이 API를 쓴다. |
| 질문 은행에 저장 | `POST /bank/questions/import { jobQuestionIds[], categoryId \| categoryName, withAnswer }` | 새 카테고리를 만들며 저장할 수 있다. |

- 공고 삭제의 "실행 취소"는 웹에서만 처리한다. 웹은 토스트가 사라진 뒤에 `DELETE` 를 보낸다.

## 5. 면접 질문 은행 (11)

| 기능 | API | 비고 |
|---|---|---|
| 카테고리 목록 | `GET /bank/categories` | |
| 카테고리 추가 | `POST /bank/categories` | |
| 카테고리 이름 변경 | `PATCH /bank/categories/{id}` | |
| 카테고리 삭제 | `DELETE /bank/categories/{id}` | 안의 질문도 같이 지운다. 공고로 가져간 질문은 복사본이라 남는다. |
| 카테고리 순서 변경 | `PUT /bank/categories/order { ids[] }` | PC 카테고리 패널의 "순서 편집"에서 바꾸고 저장한다. "전체"는 늘 맨 위, 새 카테고리는 맨 아래다. 모바일은 정한 순서로 보여 주기만 한다. |
| 질문 목록 | `GET /bank/questions?categoryId=&q=` | 검색 |
| 질문 추가 | `POST /bank/questions` | |
| 질문 수정 | `PATCH /bank/questions/{id}` | |
| 질문 삭제 | `DELETE /bank/questions/{id}` | |
| 질문 순서 변경 | `PUT /bank/questions/order { ids[] }` | 웹의 dnd-kit 순서 바꾸기 |
| 공고별 질문 묶음 | `GET /jobs/questions` | "공고에서 가져오기"용. `{ id, company, position, questions[] }[]` |

## 6. 자기소개서 (7)

공고마다 지원서의 문항과 답변을 정리하는 화면(`/cover-letters`)이다. 메뉴는 "공고 관리" 와 "면접 질문" 사이에 둔다. API별 요청·응답은 [cover-letters.md](api/cover-letters.md)에 있다.

| 기능 | API | 비고 |
|---|---|---|
| 공고별 자기소개서 목록 | `GET /cover-letters` | 등록한 공고 전체. `status`, 문항 수, 목록에 두는지(`isAdded`)를 담는다. |
| 공고 넣고 빼기 | `PATCH /cover-letters/jobs { addedIds[], removedIds[] }` | 지원 전인 공고를 목록에 넣거나 뺀다. |
| 문항 목록 | `GET /jobs/{id}/cover-letters` | |
| 문항 추가 | `POST /jobs/{id}/cover-letters` | `question, answer`. 목록 맨 아래에 넣는다. |
| 문항 수정 | `PATCH /jobs/{id}/cover-letters/{cid}` | |
| 문항 삭제 | `DELETE /jobs/{id}/cover-letters/{cid}` | 바로 지운다(복구 없음). |
| 문항 순서 변경 | `PUT /jobs/{id}/cover-letters/order { ids[] }` | 웹의 dnd-kit 순서 바꾸기 |

**화면 규칙(웹에서 처리)**

- **공고 선택**: 등록한 공고는 자동으로 나온다. 지원한 공고(지원 완료·서류 합격·합격·불합격)는 뺄 수 없다. 처음에는 목록의 첫 공고를 연다. PC는 왼쪽 목록에서 회사명·포지션으로 검색하고, 목록은 7번째 공고가 절반쯤 보이는 높이까지만 보여 준 뒤 스크롤바 없이 그 안에서 스크롤한다. 모바일은 검색 없이 선택 상자로 고른다. 검색 결과가 없어도 오른쪽에 열어 둔 자기소개서는 그대로 둔다.
- **공고 넣고 빼기**: 지원 전이거나 지원하지 않고 마감된 공고는 "공고" 옆(모바일은 선택 상자 옆) 톱니바퀴 버튼의 모달에서 체크박스로 넣고 뺀다. 목록에 있는 공고는 체크된 채로 나온다. 빼도 문항은 지우지 않아 다시 넣으면 그대로 보인다. 문항을 쓰는 중인 공고는 뺄 수 없다. 등록한 공고가 있는데 목록이 비었으면 "공고 선택하기" 로 이 모달을 열고, 등록한 공고가 없으면 "공고 추가하기" 로 공고 추가 모달을 연다.
- **번호**: 목록 순서대로 1부터 매긴다. 순서를 바꾸거나 지우면 다시 매긴다.
- **글자 수**: "공백 포함 1,192자 / 제외 919자". 포함은 줄바꿈도 한 글자로 세고, 제외는 띄어쓰기와 줄바꿈을 모두 뺀다. 글자 수 제한은 두지 않는다. 펼친 문항과 작성 칸 아래에만 보이고 접힌 문항에는 없다.
- **복사**: "답변 복사" 와 접힌 문항의 복사 아이콘은 답변만 복사한다. "전체 복사" 는 답변을 쓴 문항만 `1. 문항`, 줄바꿈, 답변 순서로 이어 붙이고 문항 사이에 빈 줄을 하나 둔다. 답변이 하나도 없으면 "전체 복사" 를 누를 수 없고, 답변이 없는 문항에는 복사 버튼이 없다. 복사하면 토스트를 띄운다.
- **작성**: 한 번에 한 문항만 고치고 "저장" 을 눌러야 저장된다. 저장에 실패하면 쓰던 내용을 그대로 둔다. 작성 중에 다른 공고를 고르거나 다른 문항을 고치려 하면 이탈 확인 모달을 띄운다.
- **이어서 추가**: 목록 아래 가운데의 동그란 + 버튼으로도 문항을 추가한다. 작성 중에는 숨긴다.
- **상태 뱃지**: `applied` 는 지원 완료, `document`·`assignment`·`first`·`second` 는 서류 합격, `final` 은 합격, `rejected` 는 불합격으로 붙인다. 지원 예정(`planned`)과 지원하지 않고 마감된 공고(`closed`)에는 붙이지 않는다.
- **펼침**: 처음에는 문항을 모두 접어 둔다. 펼친 상태는 저장하지 않아, 새로고침하거나 다른 화면·공고에 다녀오면 다시 모두 접힌다.
- **빈 상태**: 목록에 공고가 없으면, 등록한 공고가 있을 때는 고르는 모달로, 없을 때는 공고 등록 모달로 안내한다. 문항이 없으면 문항 추가로 안내한다.

**넣지 않는 것**: AI 글 추천·첨삭, 예전 답변 불러오기, 문항별 글자 수 제한.

## 7. 알림 (3)

| 기능 | API | 비고 |
|---|---|---|
| 알림 내역 | `GET /notifications` | 누르면 이동할 `jobId` 를 담는다. |
| 알림 하나 읽음 | `PATCH /notifications/{id}/read` | |
| 모두 읽음 | `PATCH /notifications/read-all` | |

**배치(크론, API 개수에 넣지 않음)**

- 자동 마감 처리: 매일 0시(한국)에 마감일이 지난 공고를 마감하고, "마감 처리 알림"을 켠 사용자에게 알린다.
- 마감 하루 전 알림: 매일 9시(한국). 아직 지원하지 않은 공고가 대상이다.
- 30일이 지난 알림과 만료된 리프레시 토큰은 0시 크론이 지운다. 이미 쓴 토큰도 재사용을 감지하려고 만료될 때까지는 남긴다.
- 알림은 인앱으로만 보낸다(헤더 종 아이콘·알림 패널). 이메일·웹 푸시는 두지 않는다.

## 8. 데이터 모델

```
User(id, provider, providerId, name, email, joinedAt, notifyDeadline, notifyClosed)
Job(id, userId, url, company, position, source, employmentType, dueDate, appliedDate,
    isClosed, retrospect, isCoverLetterAdded, sortOrder, createdAt, updatedAt)  -- (userId, url) unique. createdAt 은 등록할 때 서버가 넣는다.
JobStage(jobId, stage, result)             -- 공고마다 5행
JobQuestion(id, jobId, category, question, answer, sortOrder)
CoverLetter(id, jobId, question, answer, sortOrder)  -- 공고를 지우면 같이 지운다(onDelete: Cascade).
BankCategory(id, userId, name, sortOrder)
BankQuestion(id, categoryId, question, answer, sortOrder)
Notification(id, userId, type, jobId, dueDate, readAt, createdAt)  -- (jobId, type, dueDate) unique. 같은 마감일로 두 번 알리지 않는다.
RefreshToken(id, userId, tokenHash, expiresAt, usedAt)  -- 원문 대신 해시만 저장. 14일 뒤 만료. 로그아웃·탈퇴·재사용 감지 때와 만료 뒤 0시 크론이 지운다.
```

새 테이블을 만드는 마이그레이션에는 `ENABLE ROW LEVEL SECURITY` 를 같이 넣는다.

## 9. NestJS 모듈

| 모듈 | 담당 |
|---|---|
| `auth` | 카카오·구글 OAuth, JWT 발급(액세스는 응답 본문, 리프레시는 HttpOnly 쿠키)·재발급(rotation)·로그아웃 |
| `users` | `/me`, 알림 설정, 탈퇴 |
| `jobs` | 공고 CRUD, 전형 결과, 회고, `status`·`dday` 계산 |
| `job-preview` | 링크 미리보기, 사이트별 크롤러, 중복 URL 확인 |
| `job-questions` | 공고 면접 질문 CRUD, 순서 변경, 질문 은행과 주고받기 |
| `bank` | 질문 은행 카테고리·질문 CRUD |
| `cover-letters` | 공고별 자기소개서 목록, 문항 CRUD, 순서 변경 |
| `todos` | 할 일 계산 |
| `notifications` | `@nestjs/schedule` 크론(마감 처리, 하루 전 알림, 오래된 알림·만료된 리프레시 토큰 정리), 알림 내역 |

모든 모듈을 구현했고 웹의 목데이터도 API 호출로 바꿨다.
