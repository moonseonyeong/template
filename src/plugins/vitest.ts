import { execSync } from 'child_process';
import fs from 'fs-extra';
import path from 'path';
import type { Framework } from '../types/index.js';
import { startSpinner, succeedSpinner } from '../utils/spinner.js';
import { VERSIONS } from './versions.js';

export async function setupVitest(
  workspacePath: string,
  appPath: string,
  framework: Framework
): Promise<void> {
  startSpinner('Vitest 설정 중...');

  // 패키지 설치
  execSync(
    `pnpm add -D vitest@${VERSIONS.vitest} @testing-library/react@${VERSIONS['@testing-library/react']} @testing-library/jest-dom@${VERSIONS['@testing-library/jest-dom']} jsdom@${VERSIONS.jsdom}`,
    {
      stdio: 'pipe',
      cwd: workspacePath,
    }
  );

  // vitest.config.ts
  await fs.writeFile(
    path.join(appPath, 'vitest.config.ts'),
    `import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.{test,spec}.{ts,tsx}', 'src/test/**'],
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
      '@/app': resolve(__dirname, './src/app'),
      '@/pages': resolve(__dirname, './src/pages'),
      '@/widgets': resolve(__dirname, './src/widgets'),
      '@/features': resolve(__dirname, './src/features'),
      '@/entities': resolve(__dirname, './src/entities'),
      '@/shared': resolve(__dirname, './src/shared'),
    },
  },
});
`
  );

  // src/test/setup.ts
  const testPath = path.join(appPath, 'src/test');
  await fs.ensureDir(testPath);
  await fs.writeFile(
    path.join(testPath, 'setup.ts'),
    `import '@testing-library/jest-dom/vitest';
`
  );

  // 예제 테스트 파일
  await fs.writeFile(
    path.join(appPath, 'src/entities/user/model/store.test.ts'),
    `import { describe, it, expect, beforeEach } from 'vitest';
import { useUserStore } from './store';

describe('useUserStore', () => {
  beforeEach(() => {
    // 스토어 초기화
    useUserStore.setState({ userName: 'seonyeong' });
  });

  it('초기 userName이 seonyeong이어야 한다', () => {
    const userName = useUserStore.getState().userName;
    expect(userName).toBe('seonyeong');
  });

  it('setUserName으로 이름을 변경할 수 있어야 한다', () => {
    useUserStore.getState().setUserName('newUser');
    const userName = useUserStore.getState().userName;
    expect(userName).toBe('newUser');
  });
});
`
  );

  // package.json 스크립트 추가
  const pkgPath = path.join(workspacePath, 'package.json');
  const pkg = await fs.readJson(pkgPath);
  pkg.scripts = {
    ...pkg.scripts,
    test: 'vitest',
    'test:run': 'vitest run',
    'test:coverage': 'vitest run --coverage',
  };
  await fs.writeJson(pkgPath, pkg, { spaces: 2 });

  succeedSpinner('Vitest 설정 완료');
}
