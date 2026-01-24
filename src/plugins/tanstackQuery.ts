import { execSync } from 'child_process';
import fs from 'fs-extra';
import path from 'path';
import { startSpinner, succeedSpinner } from '../utils/spinner.js';
import { VERSIONS } from './versions.js';

export async function setupTanStackQuery(
  workspacePath: string,
  appPath: string
): Promise<void> {
  startSpinner('TanStack Query 설정 중...');

  // 패키지 설치
  execSync(`pnpm add @tanstack/react-query@${VERSIONS['@tanstack/react-query']}`, {
    stdio: 'pipe',
    cwd: workspacePath,
  });

  // entities/user/api 폴더 생성
  const userApiPath = path.join(appPath, 'src/entities/user/api');
  await fs.ensureDir(userApiPath);

  // entities/user/api/queries.ts
  await fs.writeFile(
    path.join(userApiPath, 'queries.ts'),
    `import { useQuery } from '@tanstack/react-query';
import { apiInstance } from '@/shared/api';
import type { User } from '../model/types';

// 유저 정보 조회
export const useUser = (userId: string) => {
  return useQuery({
    queryKey: ['user', userId],
    queryFn: async () => {
      const response = await apiInstance.get<User>(\`/users/\${userId}\`);
      return response.data;
    },
    enabled: !!userId,
  });
};

// 유저 목록 조회
export const useUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await apiInstance.get<User[]>('/users');
      return response.data;
    },
  });
};
`
  );

  // entities/user/api/index.ts
  await fs.writeFile(
    path.join(userApiPath, 'index.ts'),
    `export { useUser, useUsers } from './queries';
`
  );

  // entities/user/index.ts 업데이트
  await fs.writeFile(
    path.join(appPath, 'src/entities/user/index.ts'),
    `export { useUserStore } from './model/store';
export type { User } from './model/types';
export { useUser, useUsers } from './api/queries';
`
  );

  succeedSpinner('TanStack Query 설정 완료');
}
