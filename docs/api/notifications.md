# 알림 API

헤더의 종 아이콘과 알림 패널에서 쓴다. 알림은 서버 크론이 만든다(마감 하루 전, 마감 처리). 만드는 규칙은 [api-spec.md](../api-spec.md#6-알림-3)를 본다.

## 알림 내역

| 항목 | 내용 |
|---|---|
| 메서드 | `GET` |
| 엔드포인트 | `/notifications` |
| 인증 | 필요 |
| 화면 | 공통 헤더(안 읽은 수), 알림 패널 |
| 웹 타입 | `Notification[]` (`time` 대신 `createdAt`, `jobId` 추가) |

**Response 200**: 최근 것부터.

```json
{
  "data": [
    {
      "id": 1,
      "type": "deadline",
      "jobId": 1,
      "message": "[토스] Frontend Developer 공고 마감이 하루 남았어요",
      "read": false,
      "createdAt": "2026-12-07T09:00:00+09:00"
    }
  ]
}
```

| 필드 | 설명 |
|---|---|
| `type` | `deadline`(마감 하루 전), `closed`(마감 처리) |
| `jobId` | 누르면 이동할 공고. 공고를 지우면 그 알림도 지운다. |
| `message` | 화면에 그대로 보일 문장 |
| `createdAt` | 웹이 "방금 전·2시간 전·어제" 로 바꿔 보여 준다. |

## 알림 하나 읽음

| 항목 | 내용 |
|---|---|
| 메서드 | `PATCH` |
| 엔드포인트 | `/notifications/{notificationId}/read` |
| 인증 | 필요 |
| 화면 | 알림 패널에서 알림을 누를 때 |

요청 본문은 없다. `200`(`data: null`). 이미 읽은 알림이어도 성공이다.

## 모두 읽음

| 항목 | 내용 |
|---|---|
| 메서드 | `PATCH` |
| 엔드포인트 | `/notifications/read-all` |
| 인증 | 필요 |
| 화면 | 알림 패널 "모두 읽음" |

요청 본문은 없다. `200`(`data: null`).
