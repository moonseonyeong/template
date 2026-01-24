import { execSync } from 'child_process';
import fs from 'fs-extra';
import path from 'path';
import { startSpinner, succeedSpinner } from '../utils/spinner.js';
import { VERSIONS } from './versions.js';

export async function setupZustand(
  workspacePath: string,
  appPath: string
): Promise<void> {
  startSpinner('Zustand 설정 중...');

  // 패키지 설치
  execSync(`pnpm add zustand@${VERSIONS.zustand}`, {
    stdio: 'pipe',
    cwd: workspacePath,
  });

  // entities/user/model 폴더 생성
  const userModelPath = path.join(appPath, 'src/entities/user/model');
  await fs.ensureDir(userModelPath);

  // entities/user/model/types.ts
  await fs.writeFile(
    path.join(userModelPath, 'types.ts'),
    `// 도메인 엔티티 타입
export interface User {
  id: string;
  userName: string;
  email: string;
}
`
  );

  // entities/user/model/store.ts
  await fs.writeFile(
    path.join(userModelPath, 'store.ts'),
    `import { create } from 'zustand';

interface UserState {
  userName: string;
  setUserName: (name: string) => void;
}

export const useUserStore = create<UserState>((set) => ({
  userName: 'seonyeong',
  setUserName: (name) => set({ userName: name }),
}));
`
  );

  // entities/user/index.ts 업데이트
  await fs.writeFile(
    path.join(appPath, 'src/entities/user/index.ts'),
    `export { useUserStore } from './model/store';
export type { User } from './model/types';
`
  );

  succeedSpinner('Zustand 설정 완료');
}
