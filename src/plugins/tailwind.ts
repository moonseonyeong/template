import { execSync } from 'child_process';
import fs from 'fs-extra';
import path from 'path';
import type { Framework } from '../types/index.js';
import { startSpinner, succeedSpinner } from '../utils/spinner.js';
import { VERSIONS } from './versions.js';

export async function setupTailwind(
  workspacePath: string,
  appPath: string,
  framework: Framework
): Promise<void> {
  startSpinner('Tailwind CSS 설정 중...');

  // 패키지 설치
  execSync(
    `pnpm add -D tailwindcss@${VERSIONS.tailwindcss} postcss@${VERSIONS.postcss} autoprefixer@${VERSIONS.autoprefixer}`,
    {
      stdio: 'pipe',
      cwd: workspacePath,
    }
  );

  // tailwind.config.ts
  const contentPaths = getContentPaths(framework);
  await fs.writeFile(
    path.join(appPath, 'tailwind.config.ts'),
    `import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
${contentPaths.map((p) => `    '${p}',`).join('\n')}
  ],
  theme: {
    extend: {
      colors: {
        // 커스텀 컬러 추가
      },
    },
  },
  plugins: [],
};

export default config;
`
  );

  // postcss.config.js
  await fs.writeFile(
    path.join(appPath, 'postcss.config.js'),
    `module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`
  );

  succeedSpinner('Tailwind CSS 설정 완료');
}

function getContentPaths(framework: Framework): string[] {
  const basePaths = [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ];

  if (framework.includes('next')) {
    return [
      './src/app/**/*.{js,ts,jsx,tsx,mdx}',
      './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
      './src/widgets/**/*.{js,ts,jsx,tsx,mdx}',
      './src/features/**/*.{js,ts,jsx,tsx,mdx}',
      './src/entities/**/*.{js,ts,jsx,tsx,mdx}',
      './src/shared/**/*.{js,ts,jsx,tsx,mdx}',
    ];
  }

  return basePaths;
}
