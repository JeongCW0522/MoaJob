# 인증·회원 API

카카오·구글 OAuth2로 로그인한다. 액세스 토큰(JWT)은 응답 본문으로 주고 웹이 localStorage 에 둔다. 리프레시 토큰은 HttpOnly 쿠키로만 주고받는다(왜 나눴는지는 [README](README.md#토큰-보관)를 본다). 공통 규칙과 에러 코드는 [README](README.md#공통-규칙)를 본다.

## 소셜 로그인 시작

| 항목 | 내용 |
|---|---|
| 메서드 | `GET` |
| 엔드포인트 | `/oauth2/authorization/{provider}` |
| 인증 | 필요 없음 |
| 화면 | 로그인 |

웹은 axios 로 부르지 않고 브라우저 주소를 이 URL로 바꾼다. 서버는 카카오·구글 로그인 화면으로 리다이렉트한다.

**Path**

| 이름 | 타입 | 설명 |
|---|---|---|
| `provider` | `kakao` \| `google` | 로그인할 서비스 |

## 소셜 로그인 콜백

| 항목 | 내용 |
|---|---|
| 메서드 | `GET` |
| 엔드포인트 | `/oauth2/callback/{provider}` |
| 인증 | 필요 없음 |
| 화면 | 없음(카카오·구글이 부른다) |

- 카카오·구글에 등록하는 Redirect URI 는 웹 주소를 거친 `https://moajob.vercel.app/oauth2/callback/{provider}` 다(개발은 `http://localhost:3000/oauth2/callback/{provider}`). 웹의 `rewrites` 가 `/oauth2/*` 를 그대로 API로 넘긴다. API 주소(AWS)로 등록하면 쿠키가 웹 주소에 붙지 않는다.
- 처음 로그인한 사람이면 회원을 만든다.
- 리프레시 토큰만 HttpOnly 쿠키로 심고 웹의 `/login/callback` 으로 리다이렉트한다. 액세스 토큰은 URL 에 싣지 않는다(브라우저 기록·Referer 로 샌다).
- 웹의 `/login/callback` 은 로딩 화면을 보이며 `POST /auth/refresh` 로 액세스 토큰을 받아 localStorage 에 두고 대시보드(`/`)로 간다. 재발급이 실패하면 `/login?error=oauth` 로 간다.
- 실패하면 `/login?error=oauth` 로 리다이렉트한다.

## 토큰 재발급

| 항목 | 내용 |
|---|---|
| 메서드 | `POST` |
| 엔드포인트 | `/auth/refresh` |
| 인증 | 리프레시 토큰 쿠키(웹은 이 요청에만 `withCredentials: true`) |
| 화면 | 공통(로그인 직후, 새로고침했는데 localStorage 에 토큰이 없을 때, 401을 받았을 때) |

요청 본문은 없다.

**Response 200**

```json
{ "data": { "accessToken": "eyJhbGciOi..." } }
```

- 웹은 `accessToken` 을 localStorage 에 저장하고 이후 요청에 `Authorization: Bearer {accessToken}` 으로 보낸다.
- 리프레시 토큰은 쓸 때마다 새로 발급해 쿠키를 바꾼다(rotation). 이미 쓴 리프레시 토큰이 다시 오면 탈취로 보고 그 사용자의 리프레시 토큰을 모두 무효로 한다.

| HTTP | code | 언제 |
|---|---|---|
| 401 | `UNAUTHORIZED` | 쿠키가 없거나, 리프레시 토큰이 만료·무효다. |

## 로그아웃

| 항목 | 내용 |
|---|---|
| 메서드 | `POST` |
| 엔드포인트 | `/auth/logout` |
| 인증 | 리프레시 토큰 쿠키 |
| 화면 | 헤더 프로필 메뉴, 마이페이지 |

서버에 저장된 리프레시 토큰을 무효로 하고 쿠키를 지운 뒤 `200`(`data: null`)을 준다(웹은 `withCredentials: true` 로 부른다). 웹은 localStorage 의 액세스 토큰을 지우고 `/login` 으로 이동한다.

## 내 정보

| 항목 | 내용 |
|---|---|
| 메서드 | `GET` |
| 엔드포인트 | `/me` |
| 인증 | 필요 |
| 화면 | 헤더, 대시보드 Hero(이름), 마이페이지 계정 카드 |
| 웹 타입 | `MyProfile` |

**Response 200**

```json
{
  "data": {
    "name": "김개발",
    "email": "dev.kim@kakao.com",
    "provider": "kakao",
    "joinedAt": "2026-03-02",
    "jobCount": 10,
    "questionCount": 48
  }
}
```

| 필드 | 타입 | 설명 |
|---|---|---|
| `provider` | `kakao` \| `google` | 가입한 소셜 계정 |
| `joinedAt` | `YYYY-MM-DD` | 가입일 |
| `jobCount` | number | 등록한 공고 수 |
| `questionCount` | number | 질문 은행의 질문 수 |

## 알림 설정 조회

| 항목 | 내용 |
|---|---|
| 메서드 | `GET` |
| 엔드포인트 | `/me/notification-settings` |
| 인증 | 필요 |
| 화면 | 마이페이지 알림 설정 카드 |

**Response 200**

```json
{
  "data": {
    "notifyDeadline": true,
    "notifyClosed": true
  }
}
```

| 필드 | 화면 문구 |
|---|---|
| `notifyDeadline` | 마감 하루 전 알림 |
| `notifyClosed` | 마감 처리 알림 |

## 알림 설정 변경

| 항목 | 내용 |
|---|---|
| 메서드 | `PATCH` |
| 엔드포인트 | `/me/notification-settings` |
| 인증 | 필요 |
| 화면 | 마이페이지 알림 설정 카드(스위치를 바꿀 때마다) |

**Request Body**: 바꿀 필드만 보낸다. 본문이 비어 있으면 아무것도 바꾸지 않는다.

```json
{ "notifyDeadline": false }
```

**Response 200**: 바뀐 뒤의 설정 전체(조회와 같은 모양).

## 회원 탈퇴

| 항목 | 내용 |
|---|---|
| 메서드 | `DELETE` |
| 엔드포인트 | `/me` |
| 인증 | 필요 |
| 화면 | 마이페이지 탈퇴 확인 모달 |

공고, 공고 질문, 질문 은행, 알림, 리프레시 토큰을 모두 지우고 리프레시 토큰 쿠키도 지운다. `200`(`data: null`)을 주고, 웹은 localStorage 의 액세스 토큰을 지운 뒤 `/login` 으로 이동한다. 되돌릴 수 없다.
