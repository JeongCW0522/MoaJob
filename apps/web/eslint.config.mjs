import { readdirSync } from 'node:fs';
import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import pluginQuery from '@tanstack/eslint-plugin-query';
import prettier from 'eslint-plugin-prettier';
import prettierConfig from 'eslint-config-prettier';

const getImportRule = (regex) => ({
  'no-restricted-imports': [
    'error',
    {
      patterns: [
        {
          regex,
          message: '다른 기능의 내부 파일은 가져다 쓰지 않는다. 같이 쓰는 코드는 shared 로 옮긴다.',
        },
      ],
    },
  ],
});

// 랜딩은 실제 화면을 데모로 보여 주므로 검사하지 않는다.
const features = readdirSync(new URL('./src/features', import.meta.url)).filter(
  (name) => name !== 'landing',
);

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...pluginQuery.configs['flat/recommended'],

  // Prettier를 ESLint 규칙으로 실행
  {
    plugins: {
      prettier: prettier,
    },
  },

  // TS rules
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },

  // 기능 사이, shared 에서 기능으로 가는 import 금지. 공고 추가 모달은 여러 화면이 열어 쓰므로 허용한다.
  ...features.map((name) => ({
    files: [`src/features/${name}/**`],
    rules: getImportRule(`^@/features/(?!${name}/|job-create/components/AddJobModal$)`),
  })),
  { files: ['src/shared/**'], rules: getImportRule('^@/features/') },

  prettierConfig, // Prettier와 충돌하는 ESLint 규칙 비활성화

  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
  ]),
]);

export default eslintConfig;
