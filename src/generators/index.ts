import path from 'path';
import type { ProjectConfig } from '../types/index.js';
import { createNxWorkspace } from './nxWorkspace.js';
import { setupNextAppRouter } from './nextAppRouter.js';
import { setupNextPageRouter } from './nextPageRouter.js';
import { setupReactVite } from './reactVite.js';
import { setupAxios } from '../plugins/axios.js';
import { setupZustand } from '../plugins/zustand.js';
import { setupTailwind } from '../plugins/tailwind.js';
import { setupTanStackQuery } from '../plugins/tanstackQuery.js';
import { setupEslintPrettier } from '../plugins/eslintPrettier.js';
import { setupHuskyLintStaged } from '../plugins/huskyLintStaged.js';
import { setupVitest } from '../plugins/vitest.js';
import { setupShadcnRadix } from '../plugins/shadcnRadix.js';
import { setupClaudeConfig } from '../plugins/claudeConfig.js';
import { addRootScripts } from '../plugins/rootScripts.js';
import { title } from '../utils/spinner.js';

export async function createProject(config: ProjectConfig): Promise<void> {
  const { projectName, framework, options } = config;

  title('📦 프로젝트 생성 중...');

  // Step 1: Nx 워크스페이스 생성
  const workspacePath = await createNxWorkspace(config);

  // Step 2: 프레임워크별 앱 생성
  let appPath: string;

  switch (framework) {
    case 'next-app-router':
      appPath = await setupNextAppRouter(workspacePath);
      break;
    case 'next-page-router':
      appPath = await setupNextPageRouter(workspacePath);
      break;
    case 'react-vite':
      appPath = await setupReactVite(workspacePath);
      break;
    default:
      throw new Error(`Unknown framework: ${framework}`);
  }

  // Step 3: 기본 플러그인 설치 (순서 중요)
  await setupAxios(workspacePath, appPath);
  await setupZustand(workspacePath, appPath);
  await setupTailwind(workspacePath, appPath, framework);
  await setupTanStackQuery(workspacePath, appPath);

  // Step 4: 선택 플러그인 설치
  if (options.eslintPrettier) {
    await setupEslintPrettier(workspacePath, framework);
  }

  if (options.huskyLintStaged) {
    await setupHuskyLintStaged(workspacePath);
  }

  if (options.vitest) {
    await setupVitest(workspacePath, appPath, framework);
  }

  if (options.shadcnRadix) {
    await setupShadcnRadix(workspacePath, appPath, framework);
  }

  // Step 5: Claude 설정 복사
  await setupClaudeConfig(workspacePath, framework);

  // Step 6: 루트 스크립트 추가 (dev, build, start)
  await addRootScripts(workspacePath, framework);
}
