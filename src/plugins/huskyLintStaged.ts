import { execSync } from 'child_process';
import fs from 'fs-extra';
import path from 'path';
import { startSpinner, succeedSpinner } from '../utils/spinner.js';
import { VERSIONS } from './versions.js';

export async function setupHuskyLintStaged(workspacePath: string): Promise<void> {
  startSpinner('Husky + lint-staged 설정 중...');

  // 패키지 설치
  execSync(
    `pnpm add -D husky@${VERSIONS.husky} lint-staged@${VERSIONS['lint-staged']}`,
    {
      stdio: 'pipe',
      cwd: workspacePath,
    }
  );

  // .husky 폴더 생성
  const huskyPath = path.join(workspacePath, '.husky');
  await fs.ensureDir(huskyPath);

  // pre-commit hook
  await fs.writeFile(
    path.join(huskyPath, 'pre-commit'),
    `#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

pnpm lint-staged
`
  );

  // pre-commit 파일 실행 권한 부여
  execSync(`chmod +x ${path.join(huskyPath, 'pre-commit')}`, {
    stdio: 'pipe',
    cwd: workspacePath,
  });

  // .lintstagedrc
  await fs.writeJson(
    path.join(workspacePath, '.lintstagedrc'),
    {
      '*.{ts,tsx}': ['eslint --fix', 'prettier --write'],
      '*.{js,jsx}': ['eslint --fix', 'prettier --write'],
      '*.{json,md}': ['prettier --write'],
    },
    { spaces: 2 }
  );

  // package.json 스크립트 추가
  const pkgPath = path.join(workspacePath, 'package.json');
  const pkg = await fs.readJson(pkgPath);
  pkg.scripts = {
    ...pkg.scripts,
    prepare: 'husky',
  };
  await fs.writeJson(pkgPath, pkg, { spaces: 2 });

  // Husky 초기화
  execSync('pnpm exec husky', {
    stdio: 'pipe',
    cwd: workspacePath,
  });

  succeedSpinner('Husky + lint-staged 설정 완료');
}
