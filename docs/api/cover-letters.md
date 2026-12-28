# 자기소개서 API

자기소개서 화면(`/cover-letters`)에서 쓰는 API다. 공고마다 지원서의 문항과 답변을 정리한다. 화면 동작(번호, 글자 수, 복사)은 [`../api-spec.md`](../api-spec.md#6-자기소개서-7)를 따른다.

문항 하나의 모양(`CoverLetter`):

```json
{
  "id": 12,
  "question": "지원한 이유와 입사 후 이루고 싶은 목표를 작성해 주세요.",
  "answer": ""
}
```

| 필드 | 설명 |
|---|---|
| `question` | 지원서의 문항. 비워 둘 수 없다. |
| `answer` | 아직 안 썼으면 빈 문자열. 줄바꿈을 그대로 저장한다. |

문항 번호와 글자 수는 저장하지 않고 웹이 목록 순서와 `answer` 로 계산한다.

## 공고별 자기소개서 목록

| 항목 | 내용 |
|---|---|
| 메서드 | `GET` |
| 엔드포인트 | `/cover-letters` |
| 인증 | 필요 |
| 화면 | 자기소개서 왼쪽 공고 목록, 모바일 공고 선택 상자 |
| 웹 타입 | `CoverLetterJob[]` |

등록한 공고를 모두, 대시보드에서 정한 순서로 준다. 화면은 `isAdded` 인 공고만 목록에 두고, 등록한 공고는 자동으로 들어간다. 지원 전인 공고(`planned`·`closed`)는 공고 선택 모달에서 빼고 다시 넣는다. 공고 검색은 웹에서 한다.

**Response 200**

```json
{
  "data": [
    {
      "jobId": 1,
      "company": "토스",
      "position": "Frontend Developer",
      "dday": 3,
      "status": "document",
      "questionCount": 4,
      "isAdded": true
    }
  ]
}
```

| 필드 | 타입 | 설명 |
|---|---|---|
| `dday` | number \| null | 공고 목록의 `dday` 와 같은 값([계산 규칙](../api-spec.md#3-대시보드-3)) |
| `status` | JobStatus | 공고 목록의 `status` 와 같은 값. 상태 뱃지에 쓴다([표시 규칙](../api-spec.md)의 "상태 뱃지"). |
| `questionCount` | number | 문항 수 |
| `isAdded` | boolean | 자기소개서 목록에 두는지. 직접 빼지 않았거나 `status` 가 `planned`·`closed` 가 아니면 `true` 다. |

## 공고 넣고 빼기

| 항목 | 내용 |
|---|---|
| 메서드 | `PATCH` |
| 엔드포인트 | `/cover-letters/jobs` |
| 인증 | 필요 |
| 화면 | 공고 선택 모달 |

**Request Body**

```json
{ "addedIds": [3, 5], "removedIds": [1] }
```

바뀐 공고만 보낸다. `200`(`data: null`). 빼도 문항은 지우지 않는다. 배열이 아니거나 같은 id 가 겹치면 `400 VALIDATION_ERROR`, 없거나 남의 공고가 섞이면 `404 NOT_FOUND` 이고 아무것도 바꾸지 않는다.

## 문항 목록

| 항목 | 내용 |
|---|---|
| 메서드 | `GET` |
| 엔드포인트 | `/jobs/{jobId}/cover-letters` |
| 인증 | 필요 |
| 화면 | 자기소개서 문항 카드 |
| 웹 타입 | `CoverLetter[]` |

**Response 200**: 사용자가 정한 순서(`sortOrder`)대로. 문항이 없으면 빈 배열이다.

```json
{ "data": [ { "id": 12, "question": "...", "answer": "" } ] }
```

## 문항 추가

| 항목 | 내용 |
|---|---|
| 메서드 | `POST` |
| 엔드포인트 | `/jobs/{jobId}/cover-letters` |
| 인증 | 필요 |

**Request Body**

```json
{ "question": "동료와 의견이 달랐던 경험을 작성해 주세요.", "answer": "" }
```

`answer` 는 없어도 된다. 지원서의 1번 문항부터 차례로 옮겨 적으므로, 새 문항은 면접 질문과 달리 목록 **맨 아래**에 들어간다.

**Response 201**: 만든 문항(`CoverLetter`).

## 문항 수정

| 항목 | 내용 |
|---|---|
| 메서드 | `PATCH` |
| 엔드포인트 | `/jobs/{jobId}/cover-letters/{coverLetterId}` |
| 인증 | 필요 |

**Request Body**: 바꿀 필드만(`question`, `answer`).

**Response 200**: 바뀐 문항.

## 문항 삭제

| 항목 | 내용 |
|---|---|
| 메서드 | `DELETE` |
| 엔드포인트 | `/jobs/{jobId}/cover-letters/{coverLetterId}` |
| 인증 | 필요 |
| 화면 | 문항 삭제 확인 모달 |

`200`(`data: null`). 복구할 수 없다.

## 문항 순서 변경

| 항목 | 내용 |
|---|---|
| 메서드 | `PUT` |
| 엔드포인트 | `/jobs/{jobId}/cover-letters/order` |
| 인증 | 필요 |
| 화면 | 문항을 끌어서 놓을 때 |

**Request Body**: 이 공고의 문항 id 전체를 새 순서대로.

```json
{ "ids": [14, 12, 13] }
```

`200`(`data: null`). 빠지거나 남의 id 가 섞이면 `400 VALIDATION_ERROR`.

## 에러

새 에러 코드는 없다. [공통 에러 코드](README.md#에러-코드)를 쓴다.

| HTTP | code | 언제 |
|---|---|---|
| 400 | `VALIDATION_ERROR` | `question` 이 비었거나 `answer` 가 문자열이 아니다. |
| 404 | `NOT_FOUND` | 공고나 문항이 없거나 남의 것이다. |
