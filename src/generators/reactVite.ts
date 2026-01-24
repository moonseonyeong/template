import { execSync } from 'child_process';
import fs from 'fs-extra';
import path from 'path';
import { startSpinner, succeedSpinner, failSpinner } from '../utils/spinner.js';
import { createFsdStructure } from './fsdStructure.js';

export async function setupReactVite(workspacePath: string): Promise<string> {
  startSpinner('React + Vite 앱 생성 중...');

  try {
    // @nx/react, @nx/vite 플러그인 설치
    execSync('pnpm add -D @nx/react @nx/vite', {
      stdio: 'pipe',
      cwd: workspacePath,
    });

    // React + Vite 앱 생성
    execSync(
      'pnpm nx g @nx/react:application web --directory=apps/web --bundler=vite --style=css --e2eTestRunner=none --projectNameAndRootFormat=as-provided',
      {
        stdio: 'pipe',
        cwd: workspacePath,
      }
    );

    const appPath = path.join(workspacePath, 'apps/web');

    // FSD 구조 생성
    await createFsdStructure(appPath, 'react-vite');

    // React Vite 전용 파일 생성
    await createReactViteFiles(appPath);

    succeedSpinner('React + Vite 앱 생성 완료');
    return appPath;
  } catch (error) {
    failSpinner('React + Vite 앱 생성 실패');
    throw error;
  }
}

async function createReactViteFiles(appPath: string): Promise<void> {
  const srcPath = path.join(appPath, 'src');

  // main.tsx
  await fs.writeFile(
    path.join(srcPath, 'main.tsx'),
    `import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App } from './app/App';
import './app/globals.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
    },
  },
});

const root = document.getElementById('root');

if (root) {
  createRoot(root).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </StrictMode>
  );
}
`
  );

  // app/App.tsx
  await fs.writeFile(
    path.join(srcPath, 'app/App.tsx'),
    `import { HomePage } from '@/pages/home';

export function App() {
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

  // index.html
  await fs.writeFile(
    path.join(appPath, 'index.html'),
    `<!DOCTYPE html>
<html lang="ko">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Tech Assignment</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`
  );

  // vite.config.ts 경로 별칭
  const viteConfigPath = path.join(appPath, 'vite.config.ts');
  await fs.writeFile(
    viteConfigPath,
    `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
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
