# 공고 API

공고 등록(미리보기·추가), 대시보드(목록·할 일), 공고 상세(조회·수정·삭제)를 다룬다. 공고에 딸린 면접 질문은 [job-questions.md](job-questions.md)에, 자기소개서는 [cover-letters.md](cover-letters.md)에 있다. `status`·`dday`·할 일을 계산하는 규칙은 [`../api-spec.md`](../api-spec.md#3-대시보드-3)를 따른다.

## 링크로 공고 미리보기

| 항목 | 내용 |
|---|---|
| 메서드 | `POST` |
| 엔드포인트 | `/jobs/preview` |
| 인증 | 필요 |
| 화면 | 공고 추가 모달 "불러오기" |
| 웹 타입 | `JobPreview` |

**Request Body**

```json
{ "url": "https://www.wanted.co.kr/wd/231544" }
```

**Response 200**: `result` 에 따라 세 가지 중 하나다. 크롤링에 실패해도 에러가 아니라 `failed` 로 답한다.

`success`: 공고 정보를 읽었다.

```json
{
  "data": {
    "result": "success",
    "job": {
      "company": "토스",
      "position": "Frontend Developer (Web Platform)",
      "source": "원티드",
      "employmentType": "정규직",
      "dueDate": "2026-12-10"
    }
  }
}
```

`failed`: 출처만 알아냈다. 웹은 나머지를 직접 입력하게 한다.

```json
{ "data": { "result": "failed", "source": "사람인" } }
```

`duplicate`: 이미 등록한 URL이다.

```json
{
  "data": {
    "result": "duplicate",
    "jobId": 1,
    "company": "토스",
    "position": "Frontend Developer (Web Platform)"
  }
}
```

- 출처는 도메인으로 정한다: wanted → 원티드, saramin → 사람인, jobkorea → 잡코리아, linkareer → 링커리어, 그 밖 → 자사 홈페이지. `인턴십`·`기타` 는 도메인으로 정하지 않고 사용자가 출처를 직접 고른다.
- 원티드, 사람인, 잡코리아, 링커리어, 자사 홈페이지 모두 크롤링한다. 자사 홈페이지는 공통 크롤러가 구조화 데이터(JSON-LD `JobPosting`)와 메타 태그에서 읽는다.
- 페이지마다 먼저 JSON-LD `JobPosting` 을 읽는다(잡코리아, 원티드, 링커리어는 이것으로 읽힌다). 없으면 사람인은 `og:title`·`og:description`, 랠릿은 Next.js 페이지 데이터(`__NEXT_DATA__`), 그 밖의 회사 홈페이지는 `og:site_name`·`og:title` 에서 읽는다. 랠릿의 출처는 자사 홈페이지다.
- 고용 형태는 웹의 선택지로 바꾼다: `FULL_TIME`·정규직 → 정규직, `CONTRACTOR`·`TEMPORARY`·계약직 → 계약직, `INTERN` → 제목에 "전환" 이 있으면 전환형 인턴, "3개월"·"6개월" 이 있으면 그 인턴. 이것으로 못 정하면 제목에 "정규직"·"신입"·"경력" 이 있을 때 정규직으로 본다(제목에 인턴·계약직 같은 다른 형태가 있거나 `PART_TIME` 이면 제외). 그 밖은 `null`.
- 마감일이 9999년이면 상시 채용(`null`)이다. 시간대가 붙은 마감 시각은 한국 날짜로 바꾼다.
- 서버 안쪽 주소(localhost, 사설망, `169.254.0.0/16`)는 부르지 않고 `failed` 로 답한다. 리다이렉트는 3번까지, 응답은 10초·3MB까지 읽는다.
- 배포한 API(Render)에서는 잡코리아가 응답하지 않아, 잡코리아 공고 링크는 웹의 `/relay/jobkorea?id={공고 번호}`(Vercel 서울 리전)를 거쳐 읽는다. Vercel 과 Render 의 `RELAY_KEY` 가 같아야 하고, API 에 `RELAY_KEY` 가 없으면(로컬) 직접 읽는다.
- 회사명·포지션을 못 읽으면 `failed` 를 준다(로그인이 필요한 페이지, 이미지로만 된 공고, 사이트가 막은 경우).
- `job.employmentType`, `job.dueDate` 는 공고에 없으면 `null` 이다.

| HTTP | code | 언제 |
|---|---|---|
| 400 | `VALIDATION_ERROR` | URL 형식이 아니다. |

## 공고 추가

| 항목 | 내용 |
|---|---|
| 메서드 | `POST` |
| 엔드포인트 | `/jobs` |
| 인증 | 필요 |
| 화면 | 공고 추가 모달 "추가하기" |
| 웹 타입 | `CreateJobRequest` |

**Request Body**

```json
{
  "url": "https://www.wanted.co.kr/wd/231544",
  "company": "토스",
  "position": "Frontend Developer (Web Platform)",
  "source": "원티드",
  "employmentType": "정규직",
  "dueDate": "2026-12-10"
}
```

| 필드 | 필수 | 설명 |
|---|---|---|
| `url` | O | 공고 링크 |
| `company` | O | 회사명 |
| `position` | O | 포지션 |
| `source` | O | 출처 |
| `employmentType` | O | 고용 형태 |
| `dueDate` | O | `YYYY-MM-DD`, 상시 채용이면 `null` |

**Response 201**

```json
{ "data": { "id": 11 } }
```

등록일(`createdAt`)은 서버가 오늘 날짜로 넣는다. 전형 단계는 서류 `Pending`, 나머지 `None` 으로 만든다.

| HTTP | code | 언제 |
|---|---|---|
| 400 | `VALIDATION_ERROR` | 필수 값이 비었거나, URL·날짜 형식이 틀렸다. |
| 409 | `DUPLICATE_JOB` | 같은 URL을 이미 등록했다. |

## 공고 목록

| 항목 | 내용 |
|---|---|
| 메서드 | `GET` |
| 엔드포인트 | `/jobs` |
| 인증 | 필요 |
| 화면 | 대시보드(Hero, 타임라인, 필터 탭, 목록), 질문 "공고로 보내기" 모달 |
| 웹 타입 | `Job[]` |

**Query**

| 이름 | 타입 | 필수 | 설명 |
|---|---|---|---|
| `filter` | `all` \| `passed` \| `rejected` \| `closed` | X | 기본 `all`. `passed` 는 `status=final`, `closed` 는 `status=closed`(지원하지 않고 마감된 공고). |
| `q` | string | X | 회사명·포지션 검색어 |

**Response 200**: 사용자가 정한 순서(`sortOrder`)대로. 새 공고는 맨 위에 온다.

```json
{
  "data": [
    {
      "id": 1,
      "company": "토스",
      "position": "Frontend Developer (Web Platform)",
      "source": "원티드",
      "employmentType": "정규직",
      "dueDate": "2026-12-10",
      "dday": 3,
      "status": "document",
      "isClosed": false,
      "url": "https://www.wanted.co.kr/wd/231544",
      "createdAt": "2026-11-24",
      "appliedDate": "2026-11-26"
    }
  ]
}
```

| 필드 | 설명 |
|---|---|
| `dday` | 마감일 − 오늘. 상시 채용이면 `null`, 지났으면 음수 |
| `status` | `planned`, `applied`, `document`, `assignment`, `first`, `second`, `final`, `rejected`, `closed` 중 하나. 저장하지 않고 계산한다. 여러 개에 해당하면 `rejected` → 마지막 합격 단계 → `applied` → `closed` → `planned` 순서다. |
| `isClosed` | 마감 처리됐는지. 지원한 공고는 마감돼도 `status` 가 `applied` 나 합격 단계다. |
| `createdAt` | 등록일(한국 날짜). 타임라인 막대의 시작일 |
| `appliedDate` | 지원일. 아직 지원하지 않았으면 `null`. 상시 채용 막대의 끝 |

| HTTP | code | 언제 |
|---|---|---|
| 400 | `VALIDATION_ERROR` | `filter` 가 네 값 중 하나가 아니다. |

## 공고 순서 변경

| 항목 | 내용 |
|---|---|
| 메서드 | `PUT` |
| 엔드포인트 | `/jobs/order` |
| 인증 | 필요 |
| 화면 | 대시보드에서 공고를 끌어서 놓을 때 |

**Request Body**: 내 공고 id 전체를 새 순서대로.

```json
{ "ids": [3, 1, 2] }
```

`200`(`data: null`). 빠지거나 남의 id 가 섞이면 `400 VALIDATION_ERROR`.

## 이번 주 할 일

| 항목 | 내용 |
|---|---|
| 메서드 | `GET` |
| 엔드포인트 | `/todos` |
| 인증 | 필요 |
| 화면 | 대시보드 "이번 주 할 일" |
| 웹 타입 | `Todo[]` |

**Response 200**

```json
{
  "data": [
    {
      "id": 3,
      "type": "deadline",
      "title": "네이버 · FE 체험형 인턴",
      "description": "마감 D-6 · 아직 지원하지 않았어요"
    },
    {
      "id": 2,
      "type": "result",
      "title": "카카오 · 웹 프론트엔드 개발자",
      "description": "지원 후 14일 지남 · 결과를 입력해 주세요"
    }
  ]
}
```

- `id` 는 공고 id 다. 세 종류의 조건이 서로 겹치지 않아 공고 하나에 할 일은 많아야 하나다. 누르면 `/jobs/{id}` 로 간다.
- `type`: `deadline`(마감 D-7 이내, 미지원), `result`(지원 후 14일이 지났는데 대기인 단계가 있음. 마감 처리된 공고도 포함), `retro`(결과가 났는데 회고 없음).
- 마감이 가까운 `deadline`, `result`, `retro` 순서로 준다. 공고가 없으면 빈 배열을 준다.

## 공고 상세

| 항목 | 내용 |
|---|---|
| 메서드 | `GET` |
| 엔드포인트 | `/jobs/{jobId}` |
| 인증 | 필요 |
| 화면 | 공고 상세 |
| 웹 타입 | `JobDetail` (+ `updatedAt`) |

**Response 200**

```json
{
  "data": {
    "id": 1,
    "url": "https://www.wanted.co.kr/wd/231544",
    "company": "토스",
    "position": "Frontend Developer (Web Platform)",
    "source": "원티드",
    "employmentType": "정규직",
    "dueDate": "2026-12-10",
    "appliedDate": "2026-11-26",
    "isClosed": false,
    "stages": {
      "document": "Pass",
      "assignment": "Pending",
      "first": "None",
      "second": "None",
      "final": "None"
    },
    "retrospect": "",
    "updatedAt": "2026-12-07T09:30:00+09:00"
  }
}
```

| 필드 | 설명 |
|---|---|
| `appliedDate` | 지원일. 아직 지원하지 않았으면 `null` |
| `isClosed` | 마감 처리됐는지 |
| `stages` | 5단계 결과. 값은 `Pending`(대기), `Pass`, `Fail`, `None`(해당 없음) |
| `updatedAt` | 마지막으로 바뀐 시각. "자동 저장됨 · 방금 전" 표시에 쓴다. |

면접 질문은 담지 않는다. `GET /jobs/{jobId}/questions` 로 따로 받는다.

| HTTP | code | 언제 |
|---|---|---|
| 404 | `NOT_FOUND` | 없거나 남의 공고다. 숫자가 아닌 id 도 여기에 든다. |

`updatedAt` 은 UTC(`2026-12-07T00:30:00.000Z`)로 준다. 같은 시각이라 웹은 그대로 `Date` 로 읽으면 된다.

## 기본 정보 수정

| 항목 | 내용 |
|---|---|
| 메서드 | `PATCH` |
| 엔드포인트 | `/jobs/{jobId}` |
| 인증 | 필요 |
| 화면 | 공고 상세 기본 정보 카드, 마감 처리 |

**Request Body**: 바꿀 필드만 보낸다.

```json
{ "appliedDate": "2026-11-26" }
```

바꿀 수 있는 필드: `company`, `position`, `source`, `employmentType`, `dueDate`, `appliedDate`, `isClosed`. `url` 은 바꿀 수 없다.

**Response 200**: 바뀐 공고 상세 전체(`GET /jobs/{jobId}` 와 같은 모양).

## 전형 결과 수정

| 항목 | 내용 |
|---|---|
| 메서드 | `PATCH` |
| 엔드포인트 | `/jobs/{jobId}/stages` |
| 인증 | 필요 |
| 화면 | 공고 상세 전형 단계 카드 |

**Request Body**: 바꾼 단계만 보낸다.

```json
{ "assignment": "Pass" }
```

단계 이름은 `document`, `assignment`, `first`, `second`, `final`, 값은 `Pending`, `Pass`, `Fail`, `None`.

**Response 200**: 바뀐 공고 상세 전체. 목록의 `status` 도 바뀌므로 웹은 `GET /jobs`·`GET /todos` 를 invalidate 한다.

## 회고 저장

| 항목 | 내용 |
|---|---|
| 메서드 | `PUT` |
| 엔드포인트 | `/jobs/{jobId}/retrospect` |
| 인증 | 필요 |
| 화면 | 공고 상세 회고 카드 |

**Request Body**

```json
{ "retrospect": "과제 전형에서 테스트 코드를 더 챙겼어야 했다." }
```

빈 문자열이면 회고를 지운다. 언제 저장할지(입력을 멈췄을 때, 카드를 벗어날 때)는 웹이 정한다.

**Response 200**: 바뀐 공고 상세 전체.

## 공고 삭제

| 항목 | 내용 |
|---|---|
| 메서드 | `DELETE` |
| 엔드포인트 | `/jobs/{jobId}` |
| 인증 | 필요 |
| 화면 | 대시보드 목록의 삭제, 공고 상세의 삭제 |

공고와 그 공고의 면접 질문, 회고, 알림을 지우고 `200`(`data: null`)을 준다. 복구 API는 없다. 대시보드의 "실행 취소" 는 웹에서만 처리하므로, 웹은 토스트가 사라진 뒤에 이 API를 부른다.

- 전형 단계는 DB 에서 같이 지워진다(`onDelete: Cascade`). 면접 질문·알림 테이블을 만들 때도 `Job` 을 `onDelete: Cascade` 로 잇는다.
- 자기소개서 문항도 공고와 함께 지운다.
- 웹은 삭제에 실패하면 숨겼던 공고를 다시 보여 주고 에러 토스트를 띄운다.

| HTTP | code | 언제 |
|---|---|---|
| 404 | `NOT_FOUND` | 없거나 남의 공고다. 숫자가 아닌 id 도 여기에 든다. |
