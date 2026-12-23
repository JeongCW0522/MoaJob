const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

// Render 에서는 잡코리아가 응답하지 않아 Vercel 서울 리전(vercel.json)에서 공고 페이지를 대신 읽는다.
// 주소 대신 공고 번호만 받아 다른 사이트를 부르는 데 쓰지 못하게 한다.
export const GET = async (request: Request) => {
  const key = request.headers.get('x-relay-key');
  if (!process.env.RELAY_KEY || key !== process.env.RELAY_KEY) {
    return new Response(null, { status: 401 });
  }
  const id = new URL(request.url).searchParams.get('id') ?? '';
  if (!/^\d{1,12}$/.test(id)) return new Response(null, { status: 400 });

  try {
    const res = await fetch(`https://www.jobkorea.co.kr/Recruit/GI_Read/${id}`, {
      headers: { 'user-agent': USER_AGENT, 'accept-language': 'ko-KR,ko' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return new Response(`HTTP ${res.status}`, { status: 502 });
    // 남의 HTML 이 웹 주소에서 실행되지 않게 text/plain 으로 준다.
    return new Response(await res.text(), {
      headers: { 'content-type': 'text/plain; charset=utf-8', 'x-content-type-options': 'nosniff' },
    });
  } catch (error) {
    return new Response(String(error), { status: 502 });
  }
};
