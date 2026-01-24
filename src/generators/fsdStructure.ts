import fs from 'fs-extra';
import path from 'path';
import type { Framework } from '../types/index.js';
import { startSpinner, succeedSpinner } from '../utils/spinner.js';

// FSD 레이어 구조
const FSD_LAYERS = [
  'app/providers',
  'pages/home/ui',
  'widgets/header/ui',
  'features',
  'entities/user/api',
  'entities/user/model',
  'entities/user/ui',
  'shared/api',
  'shared/config',
  'shared/lib',
  'shared/ui',
  'shared/types',
] as const;

export async function createFsdStructure(
  appPath: string,
  framework: Framework
): Promise<void> {
  startSpinner('FSD 폴더 구조 생성 중...');

  const srcPath = path.join(appPath, 'src');

  // 기존 src 폴더 삭제 (Nx가 생성한 기본 구조)
  if (await fs.pathExists(srcPath)) {
    await fs.remove(srcPath);
  }

  // FSD 레이어 폴더 생성
  for (const layer of FSD_LAYERS) {
    await fs.ensureDir(path.join(srcPath, layer));
  }

  // 각 레이어에 index.ts 생성
  await createLayerIndexFiles(srcPath);

  succeedSpinner('FSD 폴더 구조 생성 완료');
}

async function createLayerIndexFiles(srcPath: string): Promise<void> {
  // entities/user/index.ts
  await fs.writeFile(
    path.join(srcPath, 'entities/user/index.ts'),
    `export * from './model/store';
export * from './model/types';
`
  );

  // shared/api/index.ts
  await fs.writeFile(
    path.join(srcPath, 'shared/api/index.ts'),
    `export { apiInstance } from './instance';
`
  );

  // shared/ui/index.ts
  await fs.writeFile(
    path.join(srcPath, 'shared/ui/index.ts'),
    `// 공통 UI 컴포넌트 export
`
  );

  // shared/lib/index.ts
  await fs.writeFile(
    path.join(srcPath, 'shared/lib/index.ts'),
    `// 유틸리티 함수 export
export const cn = (...classes: (string | undefined | null | false)[]): string => {
  return classes.filter(Boolean).join(' ');
};
`
  );

  // shared/types/index.ts
  await fs.writeFile(
    path.join(srcPath, 'shared/types/index.ts'),
    `// 공통 타입 정의
export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}
`
  );

  // shared/config/index.ts
  await fs.writeFile(
    path.join(srcPath, 'shared/config/index.ts'),
    `// 환경 변수 및 설정
export const config = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  isDev: process.env.NODE_ENV === 'development',
  isProd: process.env.NODE_ENV === 'production',
} as const;
`
  );

  // widgets/header/index.ts
  await fs.writeFile(
    path.join(srcPath, 'widgets/header/index.ts'),
    `export { Header } from './ui/Header';
`
  );

  // pages/home/index.ts
  await fs.writeFile(
    path.join(srcPath, 'pages/home/index.ts'),
    `export { HomePage } from './ui/HomePage';
`
  );
}
