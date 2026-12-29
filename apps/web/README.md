# 모아잡 웹

Next.js 16(App Router)으로 만든 모아잡의 웹입니다. 전체 구성과 구현 설명은 [맨 위 README](../../README.md)에 있습니다.

## 실행

`.env.example` 을 `.env` 로 복사한 뒤 저장소 맨 위에서 실행합니다. 데이터를 불러오려면 API 서버(`pnpm dev:api`)도 띄워야 합니다.

```bash
pnpm install
pnpm dev                      # http://localhost:3000
pnpm --filter web test:run    # 테스트
pnpm --filter web lint        # 린트
```

| 환경 변수 | 설명 |
|---|---|
| `API_URL` | `/api/*`, `/oauth2/*` 요청을 넘길 API 서버 주소. 개발 기본값은 `http://localhost:8000` 이고, Vercel에서는 없으면 빌드가 멈춥니다. |
| `NEXT_PUBLIC_GA_ID` | GA4 측정 ID. 없으면 GA4를 켜지 않습니다. Vercel의 Production 환경에만 넣습니다. |

폴더 구조와 코딩 규칙은 [AGENTS.md](AGENTS.md)에 있습니다.
