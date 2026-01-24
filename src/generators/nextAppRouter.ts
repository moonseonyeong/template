import { execSync } from 'child_process';
import fs from 'fs-extra';
import path from 'path';
import { startSpinner, succeedSpinner, failSpinner } from '../utils/spinner.js';
import { createFsdStructure } from './fsdStructure.js';

export async function setupNextAppRouter(workspacePath: string): Promise<string> {
  startSpinner('Next.js (App Router) 앱 생성 중...');

  try {
    // @nx/next 플러그인 설치
    execSync('pnpm add -D @nx/next', {
      stdio: 'pipe',
      cwd: workspacePath,
    });

    // Next.js 앱 생성
    execSync(
      'pnpm nx g @nx/next:application web --directory=apps/web --appDir=true --style=css --e2eTestRunner=none --projectNameAndRootFormat=as-provided',
      {
        stdio: 'pipe',
        cwd: workspacePath,
      }
    );

    const appPath = path.join(workspacePath, 'apps/web');

    // FSD 구조 생성
    await createFsdStructure(appPath, 'next-app-router');

    // App Router 전용 파일 생성
    await createAppRouterFiles(appPath);

    succeedSpinner('Next.js (App Router) 앱 생성 완료');
    return appPath;
  } catch (error) {
    failSpinner('Next.js (App Router) 앱 생성 실패');
    throw error;
  }
}

async function createAppRouterFiles(appPath: string): Promise<void> {
  const srcPath = path.join(appPath, 'src');

  // app/layout.tsx
  await fs.writeFile(
    path.join(srcPath, 'app/layout.tsx'),
    `import type { Metadata } from 'next';
import { Providers } from './providers/Providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'Tech Assignment',
  description: 'FSD + Clean Architecture 기반 프로젝트',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
`
  );

  // app/page.tsx
  await fs.writeFile(
    path.join(srcPath, 'app/page.tsx'),
    `import { HomePage } from '@/pages/home';

export default function Page() {
  return <HomePage />;
}
`
  );

  // app/globals.css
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

  // app/providers/Providers.tsx
  await fs.writeFile(
    path.join(srcPath, 'app/providers/Providers.tsx'),
    `'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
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
      {children}
    </QueryClientProvider>
  );
}
`
  );

  // app/providers/index.ts
  await fs.writeFile(
    path.join(srcPath, 'app/providers/index.ts'),
    `export { Providers } from './Providers';
`
  );

  // pages/home/ui/HomePage.tsx
  await fs.writeFile(
    path.join(srcPath, 'pages/home/ui/HomePage.tsx'),
    `'use client';

import { Header } from '@/widgets/header';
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
    `'use client';

import { useUserStore } from '@/entities/user';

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

  // tsconfig.json 경로 별칭 추가
  const tsconfigPath = path.join(appPath, 'tsconfig.json');
  if (await fs.pathExists(tsconfigPath)) {
    const tsconfig = await fs.readJson(tsconfigPath);
    tsconfig.compilerOptions = {
      ...tsconfig.compilerOptions,
      baseUrl: '.',
      paths: {
        '@/*': ['./src/*'],
        '@/app/*': ['./src/app/*'],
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
