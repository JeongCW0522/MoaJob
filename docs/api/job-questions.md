# 공고 면접 질문 API

공고 상세 화면의 "면접 질문" 카드에서 쓰는 API다. 질문 은행과 주고받는 두 API(가져오기, 저장)도 여기에 적는다.

질문 하나의 모양(`JobQuestion`):

```json
{
  "id": 31,
  "category": "tech",
  "question": "React에서 상태 관리 라이브러리를 선택할 때 어떤 기준으로 판단하나요?",
  "answer": ""
}
```

| 필드 | 설명 |
|---|---|
| `category` | `company`(회사/직무), `personality`(인성), `tech`(기술), `resume`(이력서/포트폴리오) |
| `answer` | 아직 안 썼으면 빈 문자열 |

## 질문 목록

| 항목 | 내용 |
|---|---|
| 메서드 | `GET` |
| 엔드포인트 | `/jobs/{jobId}/questions` |
| 인증 | 필요 |
| 화면 | 공고 상세 면접 질문 카드 |

**Response 200**: 사용자가 정한 순서(`sortOrder`)대로.

```json
{ "data": [ { "id": 31, "category": "tech", "question": "...", "answer": "" } ] }
```

## 질문 추가

| 항목 | 내용 |
|---|---|
| 메서드 | `POST` |
| 엔드포인트 | `/jobs/{jobId}/questions` |
| 인증 | 필요 |

**Request Body**

```json
{ "category": "tech", "question": "이벤트 루프를 설명해주세요", "answer": "" }
```

`answer` 는 없어도 된다. 새 질문은 목록 맨 위에 들어간다.

**Response 201**: 만든 질문(`JobQuestion`).

## 질문 수정

| 항목 | 내용 |
|---|---|
| 메서드 | `PATCH` |
| 엔드포인트 | `/jobs/{jobId}/questions/{questionId}` |
| 인증 | 필요 |

**Request Body**: 바꿀 필드만(`category`, `question`, `answer`).

**Response 200**: 바뀐 질문.

## 질문 삭제

| 항목 | 내용 |
|---|---|
| 메서드 | `DELETE` |
| 엔드포인트 | `/jobs/{jobId}/questions/{questionId}` |
| 인증 | 필요 |

`200`(`data: null`).

## 질문 순서 변경

| 항목 | 내용 |
|---|---|
| 메서드 | `PUT` |
| 엔드포인트 | `/jobs/{jobId}/questions/order` |
| 인증 | 필요 |
| 화면 | 질문을 끌어서 놓을 때 |

**Request Body**: 이 공고의 질문 id 전체를 새 순서대로.

```json
{ "ids": [33, 31, 32] }
```

`200`(`data: null`). 빠지거나 남의 id 가 섞이면 `400 VALIDATION_ERROR`.

## 질문 은행에서 가져오기

| 항목 | 내용 |
|---|---|
| 메서드 | `POST` |
| 엔드포인트 | `/jobs/{jobId}/questions/import` |
| 인증 | 필요 |
| 화면 | 공고 상세 "질문 은행에서 가져오기" 모달, 면접 질문 화면의 "공고로 보내기" 모달 |

질문 은행의 질문과 답변을 복사해 공고 질문으로 넣는다. 원본은 그대로 둔다.

**Request Body**

```json
{ "bankQuestionIds": [5, 8], "category": "tech" }
```

| 필드 | 설명 |
|---|---|
| `bankQuestionIds` | 가져올 질문 은행 질문 id |
| `category` | 공고 질문으로 넣을 때 붙일 카테고리. 질문 은행에는 이 구분이 없어서 모달에서 고른다. |

**Response 201**: 새로 만든 공고 질문 목록(`JobQuestion[]`).

## 질문 은행에 저장

| 항목 | 내용 |
|---|---|
| 메서드 | `POST` |
| 엔드포인트 | `/bank/questions/import` |
| 인증 | 필요 |
| 화면 | 공고 상세 "질문 은행에 저장" 모달, 면접 질문 화면의 "공고에서 가져오기" 모달 |

공고 질문을 질문 은행으로 복사한다.

**Request Body**

```json
{
  "jobQuestionIds": [31],
  "categoryId": 2,
  "withAnswer": true
}
```

| 필드 | 필수 | 설명 |
|---|---|---|
| `jobQuestionIds` | O | 저장할 공고 질문 id |
| `categoryId` | `categoryName` 이 없으면 O | 저장할 카테고리 |
| `categoryName` | X | 새 카테고리를 만들어 저장할 때 그 이름. `categoryId` 대신 보낸다. |
| `withAnswer` | X | 답변도 저장할지. 기본 `true` |

**Response 201**: 새로 만든 질문 은행 질문 목록(`BankQuestion[]`). 새 카테고리를 만들었으면 웹은 `GET /bank/categories` 를 invalidate 한다.

| HTTP | code | 언제 |
|---|---|---|
| 409 | `DUPLICATE_CATEGORY` | `categoryName` 과 같은 이름의 카테고리가 있다. |
