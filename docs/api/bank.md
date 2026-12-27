# 질문 은행 API

면접 질문 화면(`/questions`)에서 쓰는 API다. 공고 질문과 주고받는 API는 [job-questions.md](job-questions.md)에 있다.

## 카테고리 목록

| 항목 | 내용 |
|---|---|
| 메서드 | `GET` |
| 엔드포인트 | `/bank/categories` |
| 인증 | 필요 |
| 화면 | 면접 질문 왼쪽 카테고리 패널, 공고 상세의 질문 은행 모달 |
| 웹 타입 | `BankCategory[]` |

**Response 200**: 사용자가 정한 순서대로. 새 카테고리는 맨 아래에 온다.

```json
{ "data": [ { "id": 1, "name": "JavaScript" }, { "id": 2, "name": "React" } ] }
```

## 카테고리 추가

| 항목 | 내용 |
|---|---|
| 메서드 | `POST` |
| 엔드포인트 | `/bank/categories` |
| 인증 | 필요 |

**Request Body**

```json
{ "name": "네트워크" }
```

**Response 201**: 만든 카테고리.

| HTTP | code | 언제 |
|---|---|---|
| 409 | `DUPLICATE_CATEGORY` | 같은 이름이 있다. |

## 카테고리 이름 변경

| 항목 | 내용 |
|---|---|
| 메서드 | `PATCH` |
| 엔드포인트 | `/bank/categories/{categoryId}` |
| 인증 | 필요 |

**Request Body**: `{ "name": "CS 기본" }`

**Response 200**: 바뀐 카테고리. 같은 이름이 있으면 `409 DUPLICATE_CATEGORY`.

## 카테고리 삭제

| 항목 | 내용 |
|---|---|
| 메서드 | `DELETE` |
| 엔드포인트 | `/bank/categories/{categoryId}` |
| 인증 | 필요 |

`200`(`data: null`). 안에 있던 질문도 같이 지운다. 공고로 가져간 질문은 복사본이라 그대로 남는다. 웹은 확인 모달에 지워질 질문 수를 보여 준다.

## 카테고리 순서 변경

| 항목 | 내용 |
|---|---|
| 메서드 | `PUT` |
| 엔드포인트 | `/bank/categories/order` |
| 인증 | 필요 |
| 화면 | 면접 질문 카테고리 패널의 "순서 편집"에서 저장할 때 |

**Request Body**: 사용자의 카테고리 id 전체를 새 순서대로.

```json
{ "ids": [2, 1, 3] }
```

`200`(`data: null`). 빠지거나 남의 id 가 섞이면 `400 VALIDATION_ERROR`.

## 질문 목록

| 항목 | 내용 |
|---|---|
| 메서드 | `GET` |
| 엔드포인트 | `/bank/questions` |
| 인증 | 필요 |
| 화면 | 면접 질문 목록, 공고 상세 "질문 은행에서 가져오기" 모달 |
| 웹 타입 | `BankQuestion[]` |

**Query**

| 이름 | 타입 | 필수 | 설명 |
|---|---|---|---|
| `categoryId` | number | X | 없으면 전체 |
| `q` | string | X | 질문 검색어 |

**Response 200**: 사용자가 정한 순서대로.

```json
{
  "data": [
    {
      "id": 5,
      "categoryId": 1,
      "question": "클로저란 무엇이고 어디에 활용하나요?",
      "answer": "함수가 선언될 때의 렉시컬 환경을 기억하는 것..."
    }
  ]
}
```

`answer` 가 빈 문자열이면 웹은 "답변 필요" 뱃지를 붙인다.

## 질문 추가

| 항목 | 내용 |
|---|---|
| 메서드 | `POST` |
| 엔드포인트 | `/bank/questions` |
| 인증 | 필요 |

**Request Body**

```json
{ "categoryId": 1, "question": "this는 어떻게 결정되나요?", "answer": "" }
```

**Response 201**: 만든 질문. 목록 맨 위에 들어간다.

## 질문 수정

| 항목 | 내용 |
|---|---|
| 메서드 | `PATCH` |
| 엔드포인트 | `/bank/questions/{questionId}` |
| 인증 | 필요 |

**Request Body**: 바꿀 필드만(`categoryId`, `question`, `answer`).

**Response 200**: 바뀐 질문.

## 질문 삭제

| 항목 | 내용 |
|---|---|
| 메서드 | `DELETE` |
| 엔드포인트 | `/bank/questions/{questionId}` |
| 인증 | 필요 |

`200`(`data: null`).

## 질문 순서 변경

| 항목 | 내용 |
|---|---|
| 메서드 | `PUT` |
| 엔드포인트 | `/bank/questions/order` |
| 인증 | 필요 |
| 화면 | 면접 질문 목록에서 질문을 끌어서 놓을 때 |

**Request Body**: 사용자의 질문 은행 질문 id 전체를 새 순서대로.

```json
{ "ids": [8, 5, 6, 7] }
```

`200`(`data: null`). 빠지거나 남의 id 가 섞이면 `400 VALIDATION_ERROR`.

## 공고별 질문 묶음

| 항목 | 내용 |
|---|---|
| 메서드 | `GET` |
| 엔드포인트 | `/jobs/questions` |
| 인증 | 필요 |
| 화면 | 면접 질문 "공고에서 가져오기" 모달 |
| 웹 타입 | `Posting[]` |

질문이 하나 이상 있는 공고만, 대시보드에서 정한 순서로 준다.

**Response 200**

```json
{
  "data": [
    {
      "id": 1,
      "company": "토스",
      "position": "Frontend Developer",
      "questions": [
        { "id": 31, "category": "tech", "question": "...", "answer": "" }
      ]
    }
  ]
}
```

고른 질문은 `POST /bank/questions/import` 로 저장한다([job-questions.md](job-questions.md#질문-은행에-저장)).
