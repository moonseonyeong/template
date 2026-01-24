import { execSync } from 'child_process';
import path from 'path';
import type { ProjectConfig } from '../types/index.js';
import { startSpinner, succeedSpinner, failSpinner } from '../utils/spinner.js';

export async function createNxWorkspace(config: ProjectConfig): Promise<string> {
  const { projectName } = config;
  const targetDir = path.resolve(process.cwd(), projectName);

  startSpinner('Nx 워크스페이스 생성 중...');

  try {
    // Nx 워크스페이스 생성 (apps preset, pnpm 고정)
    execSync(
      `pnpm dlx create-nx-workspace@latest ${projectName} --preset=apps --packageManager=pnpm --nxCloud=skip --interactive=false`,
      {
        stdio: 'pipe',
        cwd: process.cwd(),
      }
    );

    succeedSpinner('Nx 워크스페이스 생성 완료');
    return targetDir;
  } catch (error) {
    failSpinner('Nx 워크스페이스 생성 실패');
    throw error;
  }
}

export async function addNxPlugin(workspacePath: string, plugin: string): Promise<void> {
  try {
    execSync(`pnpm add -D ${plugin}`, {
      stdio: 'pipe',
      cwd: workspacePath,
    });
  } catch (error) {
    console.error(`Failed to add plugin: ${plugin}`);
    throw error;
  }
}
