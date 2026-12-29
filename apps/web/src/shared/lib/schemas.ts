import { z } from 'zod';

export const jobUrlSchema = z.object({
  url: z.url({
    protocol: /^https$/,
    error: '올바른 URL 형식이 아니에요. https://로 시작하는지 확인해주세요.',
  }),
});
