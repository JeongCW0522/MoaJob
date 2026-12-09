import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactCompiler: true,
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  // 브라우저가 웹 주소 하나만 보게 해 리프레시 쿠키를 같은 사이트 쿠키로 쓴다(docs/api/README.md 토큰 보관).
  async rewrites() {
    const apiUrl = process.env.API_URL ?? 'http://localhost:8000';
    return [
      { source: '/api/:path*', destination: `${apiUrl}/:path*` },
      { source: '/oauth2/:path*', destination: `${apiUrl}/oauth2/:path*` },
    ];
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
      '*.svg': {
        // viewBox 를 지우면 width/height 로 크기를 바꿀 때 그림이 잘려서 남겨 둔다.
        loaders: [
          {
            loader: '@svgr/webpack',
            options: {
              svgoConfig: {
                // prefixIds: 여러 SVG가 한 화면에 있을 때 clipPath id 가 겹쳐 서로 잘리지 않게 파일마다 접두사를 붙인다.
                plugins: [
                  { name: 'preset-default', params: { overrides: { removeViewBox: false } } },
                  'prefixIds',
                ],
              },
            },
          },
        ],
        as: '*.js',
      },
    },
  },
};

export default nextConfig;
