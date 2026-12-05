import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    // 마이그레이션은 Supabase 트랜잭션 풀러(6543)에서 동작하지 않아 직접 연결 주소를 쓴다.
    url: process.env['DIRECT_URL'],
  },
});
