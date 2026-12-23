import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { GET } from './route';

const getResponse = (id: string, key?: string) =>
  GET(
    new Request(`http://localhost/relay/jobkorea?id=${id}`, {
      headers: key ? { 'x-relay-key': key } : {},
    }),
  );

const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('RELAY_KEY', 'test-key');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  fetchMock.mockReset();
});

it('키가 없거나 틀리면 401 이고 잡코리아를 부르지 않는다', async () => {
  expect((await getResponse('1')).status).toBe(401);
  expect((await getResponse('1', 'wrong')).status).toBe(401);
  vi.stubEnv('RELAY_KEY', '');
  expect((await getResponse('1', '')).status).toBe(401);
  expect(fetchMock).not.toHaveBeenCalled();
});

it('공고 번호가 숫자가 아니면 400 이다', async () => {
  expect((await getResponse('../login', 'test-key')).status).toBe(400);
  expect(fetchMock).not.toHaveBeenCalled();
});

it('공고 페이지를 글자로 돌려주고, 읽지 못하면 502 와 이유를 준다', async () => {
  fetchMock.mockResolvedValueOnce(new Response('<title>공고</title>'));
  const success = await getResponse('50217130', 'test-key');
  expect(success.headers.get('content-type')).toContain('text/plain');
  expect(await success.text()).toBe('<title>공고</title>');

  fetchMock.mockRejectedValueOnce(new Error('timeout'));
  const failure = await getResponse('50217130', 'test-key');
  expect(failure.status).toBe(502);
  expect(await failure.text()).toContain('timeout');
});
