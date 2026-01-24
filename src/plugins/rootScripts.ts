import fs from 'fs-extra';
import path from 'path';
import type { Framework } from '../types/index.js';
import { startSpinner, succeedSpinner } from '../utils/spinner.js';

export async function addRootScripts(
  workspacePath: string,
  framework: Framework
): Promise<void> {
  startSpinner('루트 스크립트 추가 중...');

  const pkgPath = path.join(workspacePath, 'package.json');
  const pkg = await fs.readJson(pkgPath);

  // Nx 명령어로 web 앱 실행하는 스크립트 추가
  pkg.scripts = {
    ...pkg.scripts,
    dev: 'nx dev web',
    build: 'nx build web',
    start: framework.includes('next') ? 'nx start web' : 'nx preview web',
  };

  await fs.writeJson(pkgPath, pkg, { spaces: 2 });

  succeedSpinner('루트 스크립트 추가 완료');
}
