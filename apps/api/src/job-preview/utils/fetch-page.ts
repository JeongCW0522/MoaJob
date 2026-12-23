import { lookup } from 'node:dns/promises';
import { BlockList } from 'node:net';

const MAX_BYTES = 3_000_000;
const MAX_REDIRECTS = 3;
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

// 사용자가 준 주소를 서버가 부르므로, 서버 안쪽(EC2 메타데이터, 사설망, localhost)은 막는다.
// ::ffff:127.0.0.1 같은 IPv4 매핑 주소는 BlockList 가 IPv4 규칙으로 검사한다.
const privateNetworks = new BlockList();
for (const [network, prefix] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.168.0.0', 16],
] as const) {
  privateNetworks.addSubnet(network, prefix, 'ipv4');
}
for (const [network, prefix] of [
  ['::', 127],
  ['fc00::', 7],
  ['fe80::', 10],
] as const) {
  privateNetworks.addSubnet(network, prefix, 'ipv6');
}

// shortcut: fetch 가 DNS 를 다시 조회하므로 DNS rebinding 은 막지 못한다. 막아야 하면 확인한 IP 로 직접 연결한다.
const isPublicHost = async (hostname: string) => {
  const addresses = await lookup(hostname.replace(/^\[|\]$/g, ''), { all: true });
  return addresses.every(
    ({ address, family }) => !privateNetworks.check(address, family === 6 ? 'ipv6' : 'ipv4'),
  );
};

const readText = async (res: Response) => {
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = res.body?.getReader();
  while (reader && size < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.length;
  }
  await reader?.cancel();

  const charset = /charset=([\w-]+)/i.exec(res.headers.get('content-type') ?? '')?.[1];
  let decoder: TextDecoder;
  try {
    decoder = new TextDecoder(charset ?? 'utf-8');
  } catch {
    decoder = new TextDecoder();
  }
  return decoder.decode(Buffer.concat(chunks));
};

/** 공개된 http(s) 페이지의 HTML 을 읽는다. 부르면 안 되는 주소면 null 이고, 사이트가 거절하면 에러를 던진다. */
export const fetchPage = async (url: string): Promise<string | null> => {
  let current = new URL(url);
  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects++) {
    if (!['http:', 'https:'].includes(current.protocol)) return null;
    if (!(await isPublicHost(current.hostname))) return null;

    const res = await fetch(current, {
      redirect: 'manual',
      headers: { 'user-agent': USER_AGENT, 'accept-language': 'ko-KR,ko' },
      signal: AbortSignal.timeout(10_000),
    });
    const location = res.headers.get('location');
    if (res.status >= 300 && res.status < 400 && location) {
      current = new URL(location, current);
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return readText(res);
  }
  return null;
};

/** 잡코리아 공고를 웹(Vercel 서울)의 /relay/jobkorea 를 거쳐 읽는다. Render 에서 직접 부르면 응답이 없다. */
export const fetchJobkoreaRelay = async (id: string, webUrl: string, key: string) => {
  const res = await fetch(`${webUrl}/relay/jobkorea?id=${id}`, {
    redirect: 'error',
    headers: { 'x-relay-key': key },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`relay HTTP ${res.status} ${(await readText(res)).slice(0, 200)}`);
  return readText(res);
};
