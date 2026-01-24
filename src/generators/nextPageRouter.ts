import { execSync } from 'child_process';
import fs from 'fs-extra';
import path from 'path';
import { startSpinner, succeedSpinner, failSpinner } from '../utils/spinner.js';
import { createFsdStructure } from './fsdStructure.js';

export async function setupNextPageRouter(workspacePath: string): Promise<string> {
  startSpinner('Next.js (Page Router) 앱 생성 중...');

  try {
    // @nx/next 플러그인 설치
    execSync('pnpm add -D @nx/next', {
      stdio: 'pipe',
      cwd: workspacePath,
    });

    // Next.js 앱 생성 (Page Router)
    execSync(
      'pnpm nx g @nx/next:application web --directory=apps/web --appDir=false --style=css --e2eTestRunner=none --projectNameAndRootFormat=as-provided',
      {
        stdio: 'pipe',
        cwd: workspacePath,
      }
    );

    const appPath = path.join(workspacePath, 'apps/web');

    // FSD 구조 생성
    await createFsdStructure(appPath, 'next-page-router');

    // Page Router 전용 파일 생성
    await createPageRouterFiles(appPath);

    succeedSpinner('Next.js (Page Router) 앱 생성 완료');
    return appPath;
  } catch (error) {
    failSpinner('Next.js (Page Router) 앱 생성 실패');
    throw error;
  }
}

async function createPageRouterFiles(appPath: string): Promise<void> {
  const srcPath = path.join(appPath, 'src');
  const pagesPath = path.join(srcPath, 'pages-router');

  // pages 폴더 생성 (FSD의 pages와 구분)
  await fs.ensureDir(pagesPath);

  // pages/_app.tsx
  await fs.writeFile(
    path.join(pagesPath, '_app.tsx'),
    `import type { AppProps } from 'next/app';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import '../app/globals.css';

export default function App({ Component, pageProps }: AppProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 1,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <Component {...pageProps} />
    </QueryClientProvider>
  );
}
`
  );

  // pages/index.tsx
  await fs.writeFile(
    path.join(pagesPath, 'index.tsx'),
    `import { HomePage } from '@/pages/home';

export default function Page() {
  return <HomePage />;
}
`
  );

  // app/globals.css
  await fs.ensureDir(path.join(srcPath, 'app'));
  await fs.writeFile(
    path.join(srcPath, 'app/globals.css'),
    `@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --foreground-rgb: 0, 0, 0;
  --background-rgb: 255, 255, 255;
}

@media (prefers-color-scheme: dark) {
  :root {
    --foreground-rgb: 255, 255, 255;
    --background-rgb: 0, 0, 0;
  }
}

body {
  color: rgb(var(--foreground-rgb));
  background: rgb(var(--background-rgb));
}
`
  );

  // pages/home/ui/HomePage.tsx
  await fs.writeFile(
    path.join(srcPath, 'pages/home/ui/HomePage.tsx'),
    `import { Header } from '@/widgets/header';
import { useUserStore } from '@/entities/user';

export function HomePage() {
  const userName = useUserStore((state) => state.userName);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-4">
          안녕하세요, {userName}님!
        </h1>
        <p className="text-gray-600">
          FSD + Clean Architecture 기반 프로젝트입니다.
        </p>
      </main>
    </div>
  );
}
`
  );

  // widgets/header/ui/Header.tsx
  await fs.writeFile(
    path.join(srcPath, 'widgets/header/ui/Header.tsx'),
    `import { useUserStore } from '@/entities/user';

export function Header() {
  const userName = useUserStore((state) => state.userName);

  return (
    <header className="border-b">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Tech Assignment</h1>
        <span className="text-gray-600">{userName}</span>
      </div>
    </header>
  );
}
`
  );

  // next.config.js 수정 (pages 디렉토리 경로)
  const nextConfigPath = path.join(appPath, 'next.config.js');
  await fs.writeFile(
    nextConfigPath,
    `// @ts-check

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Page Router용 pages 디렉토리 설정
  pageExtensions: ['tsx', 'ts', 'jsx', 'js'],
};

module.exports = nextConfig;
`
  );

  // tsconfig.json 경로 별칭 추가
  const tsconfigPath = path.join(appPath, 'tsconfig.json');
  if (await fs.pathExists(tsconfigPath)) {
    const tsconfig = await fs.readJson(tsconfigPath);
    tsconfig.compilerOptions = {
      ...tsconfig.compilerOptions,
      baseUrl: '.',
      paths: {
        '@/*': ['./src/*'],
        '@/pages/*': ['./src/pages/*'],
        '@/widgets/*': ['./src/widgets/*'],
        '@/features/*': ['./src/features/*'],
        '@/entities/*': ['./src/entities/*'],
        '@/shared/*': ['./src/shared/*'],
      },
    };
    await fs.writeJson(tsconfigPath, tsconfig, { spaces: 2 });
  }
}
