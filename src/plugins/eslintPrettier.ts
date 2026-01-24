import { execSync } from 'child_process';
import fs from 'fs-extra';
import path from 'path';
import type { Framework } from '../types/index.js';
import { startSpinner, succeedSpinner } from '../utils/spinner.js';
import { VERSIONS } from './versions.js';

export async function setupEslintPrettier(
  workspacePath: string,
  framework: Framework
): Promise<void> {
  startSpinner('ESLint + Prettier 설정 중...');

  // 패키지 설치
  const packages = [
    `eslint@${VERSIONS.eslint}`,
    `prettier@${VERSIONS.prettier}`,
    `eslint-config-prettier@${VERSIONS['eslint-config-prettier']}`,
    `@typescript-eslint/eslint-plugin@${VERSIONS['@typescript-eslint/eslint-plugin']}`,
    `@typescript-eslint/parser@${VERSIONS['@typescript-eslint/parser']}`,
  ];

  // Next.js인 경우 추가 패키지
  if (framework.includes('next')) {
    packages.push('eslint-config-next');
  }

  execSync(`pnpm add -D ${packages.join(' ')}`, {
    stdio: 'pipe',
    cwd: workspacePath,
  });

  // .eslintrc.json
  const eslintConfig = getEslintConfig(framework);
  await fs.writeJson(
    path.join(workspacePath, '.eslintrc.json'),
    eslintConfig,
    { spaces: 2 }
  );

  // .prettierrc
  await fs.writeJson(
    path.join(workspacePath, '.prettierrc'),
    {
      semi: true,
      singleQuote: true,
      tabWidth: 2,
      trailingComma: 'es5',
      printWidth: 100,
      bracketSpacing: true,
      arrowParens: 'always',
    },
    { spaces: 2 }
  );

  // .prettierignore
  await fs.writeFile(
    path.join(workspacePath, '.prettierignore'),
    `node_modules
dist
.next
build
coverage
*.min.js
pnpm-lock.yaml
`
  );

  // package.json 스크립트 추가
  const pkgPath = path.join(workspacePath, 'package.json');
  const pkg = await fs.readJson(pkgPath);
  pkg.scripts = {
    ...pkg.scripts,
    lint: 'eslint . --ext .ts,.tsx,.js,.jsx',
    'lint:fix': 'eslint . --ext .ts,.tsx,.js,.jsx --fix',
    format: 'prettier --write "**/*.{ts,tsx,js,jsx,json,md}"',
    'format:check': 'prettier --check "**/*.{ts,tsx,js,jsx,json,md}"',
  };
  await fs.writeJson(pkgPath, pkg, { spaces: 2 });

  succeedSpinner('ESLint + Prettier 설정 완료');
}

function getEslintConfig(framework: Framework): Record<string, unknown> {
  const baseConfig = {
    root: true,
    parser: '@typescript-eslint/parser',
    parserOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      ecmaFeatures: {
        jsx: true,
      },
    },
    plugins: ['@typescript-eslint'],
    extends: [
      'eslint:recommended',
      'plugin:@typescript-eslint/recommended',
      'prettier',
    ],
    rules: {
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      // FSD import 규칙
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            // 상위 레이어에서 하위 레이어만 import 가능
            {
              group: ['@/pages/*', '../pages/*'],
              message: 'pages 레이어는 app에서만 import 가능합니다.',
            },
          ],
        },
      ],
    },
    ignorePatterns: ['node_modules', 'dist', '.next', 'build'],
  };

  if (framework.includes('next')) {
    return {
      ...baseConfig,
      extends: [
        'eslint:recommended',
        'plugin:@typescript-eslint/recommended',
        'next/core-web-vitals',
        'prettier',
      ],
    };
  }

  return baseConfig;
}
