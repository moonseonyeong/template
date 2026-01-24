#!/usr/bin/env node

// src/index.ts
import { Command } from "commander";
import chalk3 from "chalk";

// src/prompts/projectPrompts.ts
import { input } from "@inquirer/prompts";
import fs from "fs-extra";
import path from "path";
async function askProjectName(defaultName) {
  const projectName = await input({
    message: "\uD504\uB85C\uC81D\uD2B8 \uC774\uB984\uC744 \uC785\uB825\uD558\uC138\uC694:",
    default: defaultName || "my-tech-assignment",
    validate: (value) => {
      if (!value.trim()) {
        return "\uD504\uB85C\uC81D\uD2B8 \uC774\uB984\uC744 \uC785\uB825\uD574\uC8FC\uC138\uC694.";
      }
      const validNameRegex = /^(?:@[a-z0-9-*~][a-z0-9-*._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;
      if (!validNameRegex.test(value)) {
        return "\uC62C\uBC14\uB978 \uD504\uB85C\uC81D\uD2B8 \uC774\uB984\uC744 \uC785\uB825\uD574\uC8FC\uC138\uC694. (\uC18C\uBB38\uC790, \uC22B\uC790, \uD558\uC774\uD508\uB9CC \uC0AC\uC6A9 \uAC00\uB2A5)";
      }
      const targetDir = path.resolve(process.cwd(), value);
      if (fs.existsSync(targetDir)) {
        return `'${value}' \uB514\uB809\uD1A0\uB9AC\uAC00 \uC774\uBBF8 \uC874\uC7AC\uD569\uB2C8\uB2E4.`;
      }
      return true;
    }
  });
  return projectName;
}

// src/prompts/frameworkPrompts.ts
import { select } from "@inquirer/prompts";
async function askFramework() {
  const framework = await select({
    message: "\uD504\uB808\uC784\uC6CC\uD06C\uB97C \uC120\uD0DD\uD558\uC138\uC694:",
    choices: [
      {
        value: "next-app-router",
        name: "Next.js (App Router) - \uAD8C\uC7A5",
        description: "React 19 + App Router + Server Components"
      },
      {
        value: "next-page-router",
        name: "Next.js (Page Router)",
        description: "React 19 + Pages Router (\uAE30\uC874 \uBC29\uC2DD)"
      },
      {
        value: "react-vite",
        name: "React + Vite",
        description: "React 19 + Vite (SPA)"
      }
    ],
    default: "next-app-router"
  });
  return framework;
}

// src/prompts/optionsPrompts.ts
import { checkbox, confirm } from "@inquirer/prompts";
import chalk from "chalk";
async function askOptions(framework) {
  console.log();
  console.log(chalk.blue("\u2139"), chalk.bold("\uAE30\uBCF8 \uD3EC\uD568 \uD56D\uBAA9:"));
  console.log(chalk.gray("  \u2713 Zustand (\uC0C1\uD0DC\uAD00\uB9AC)"));
  console.log(chalk.gray("  \u2713 Tailwind CSS (\uC2A4\uD0C0\uC77C\uB9C1)"));
  console.log(chalk.gray("  \u2713 TanStack Query (\uC11C\uBC84 \uC0C1\uD0DC)"));
  console.log(chalk.gray("  \u2713 Axios (HTTP \uD074\uB77C\uC774\uC5B8\uD2B8)"));
  console.log();
  const choices = [
    {
      value: "eslintPrettier",
      name: "ESLint + Prettier (\uCF54\uB4DC \uD488\uC9C8 & \uD3EC\uB9F7\uD305)",
      checked: true
    },
    {
      value: "huskyLintStaged",
      name: "Husky + lint-staged (\uCEE4\uBC0B \uC804 \uC790\uB3D9 \uAC80\uC0AC)",
      checked: true
    },
    {
      value: "vitest",
      name: "Vitest (\uB2E8\uC704 \uD14C\uC2A4\uD2B8)",
      checked: false
    },
    {
      value: "shadcnRadix",
      name: "shadcn/ui + Radix (UI \uCEF4\uD3EC\uB10C\uD2B8)",
      checked: false
    }
  ];
  const selected = await checkbox({
    message: "\uCD94\uAC00\uD560 \uB3C4\uAD6C\uB97C \uC120\uD0DD\uD558\uC138\uC694:",
    choices: choices.map((c) => ({
      value: c.value,
      name: c.name,
      checked: c.checked
    }))
  });
  return {
    eslintPrettier: selected.includes("eslintPrettier"),
    huskyLintStaged: selected.includes("huskyLintStaged"),
    vitest: selected.includes("vitest"),
    shadcnRadix: selected.includes("shadcnRadix")
  };
}
async function confirmConfig(projectName, framework, options) {
  console.log();
  console.log(chalk.bold("\u{1F4CB} \uC0DD\uC131\uD560 \uD504\uB85C\uC81D\uD2B8 \uC124\uC815:"));
  console.log();
  console.log(`  ${chalk.gray("\uC774\uB984:")} ${chalk.cyan(projectName)}`);
  console.log(`  ${chalk.gray("\uD504\uB808\uC784\uC6CC\uD06C:")} ${chalk.cyan(formatFramework(framework))}`);
  console.log(`  ${chalk.gray("\uD328\uD0A4\uC9C0 \uB9E4\uB2C8\uC800:")} ${chalk.cyan("pnpm")}`);
  console.log(`  ${chalk.gray("\uD3F4\uB354 \uAD6C\uC870:")} ${chalk.cyan("FSD + Clean Architecture")}`);
  console.log();
  const selectedOptions = Object.entries(options).filter(([, value]) => value).map(([key]) => formatOption(key));
  if (selectedOptions.length > 0) {
    console.log(`  ${chalk.gray("\uCD94\uAC00 \uB3C4\uAD6C:")} ${chalk.cyan(selectedOptions.join(", "))}`);
    console.log();
  }
  const confirmed = await confirm({
    message: "\uC774\uB300\uB85C \uC9C4\uD589\uD558\uC2DC\uACA0\uC2B5\uB2C8\uAE4C?",
    default: true
  });
  return confirmed;
}
function formatFramework(framework) {
  const names = {
    "next-app-router": "Next.js (App Router)",
    "next-page-router": "Next.js (Page Router)",
    "react-vite": "React + Vite"
  };
  return names[framework];
}
function formatOption(key) {
  const names = {
    eslintPrettier: "ESLint + Prettier",
    huskyLintStaged: "Husky",
    vitest: "Vitest",
    shadcnRadix: "shadcn/ui"
  };
  return names[key];
}

// src/prompts/index.ts
async function collectProjectInfo(defaultProjectName) {
  const projectName = await askProjectName(defaultProjectName);
  const framework = await askFramework();
  const options = await askOptions(framework);
  const confirmed = await confirmConfig(projectName, framework, options);
  if (!confirmed) {
    console.log("\uD504\uB85C\uC81D\uD2B8 \uC0DD\uC131\uC774 \uCDE8\uC18C\uB418\uC5C8\uC2B5\uB2C8\uB2E4.");
    process.exit(0);
  }
  return {
    projectName,
    framework,
    options
  };
}

// src/generators/nxWorkspace.ts
import { execSync } from "child_process";
import path2 from "path";

// src/utils/spinner.ts
import ora from "ora";
import chalk2 from "chalk";
var currentSpinner = null;
function startSpinner(text) {
  if (currentSpinner) {
    currentSpinner.stop();
  }
  currentSpinner = ora(text).start();
  return currentSpinner;
}
function succeedSpinner(text) {
  if (currentSpinner) {
    currentSpinner.succeed(text);
    currentSpinner = null;
  }
}
function failSpinner(text) {
  if (currentSpinner) {
    currentSpinner.fail(text);
    currentSpinner = null;
  }
}
function stopSpinner() {
  if (currentSpinner) {
    currentSpinner.stop();
    currentSpinner = null;
  }
}
function success(message) {
  stopSpinner();
  console.log(chalk2.green("\u2713"), message);
}
function error(message) {
  stopSpinner();
  console.log(chalk2.red("\u2717"), message);
}
function info(message) {
  stopSpinner();
  console.log(chalk2.blue("\u2139"), message);
}
function title(message) {
  stopSpinner();
  console.log();
  console.log(chalk2.bold.cyan(message));
  console.log();
}

// src/generators/nxWorkspace.ts
async function createNxWorkspace(config) {
  const { projectName } = config;
  const targetDir = path2.resolve(process.cwd(), projectName);
  startSpinner("Nx \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC0DD\uC131 \uC911...");
  try {
    execSync(
      `pnpm dlx create-nx-workspace@latest ${projectName} --preset=apps --packageManager=pnpm --nxCloud=skip --interactive=false`,
      {
        stdio: "pipe",
        cwd: process.cwd()
      }
    );
    succeedSpinner("Nx \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC0DD\uC131 \uC644\uB8CC");
    return targetDir;
  } catch (error2) {
    failSpinner("Nx \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC0DD\uC131 \uC2E4\uD328");
    throw error2;
  }
}

// src/generators/nextAppRouter.ts
import { execSync as execSync2 } from "child_process";
import fs3 from "fs-extra";
import path4 from "path";

// src/generators/fsdStructure.ts
import fs2 from "fs-extra";
import path3 from "path";
var FSD_LAYERS = [
  "app/providers",
  "pages/home/ui",
  "widgets/header/ui",
  "features",
  "entities/user/api",
  "entities/user/model",
  "entities/user/ui",
  "shared/api",
  "shared/config",
  "shared/lib",
  "shared/ui",
  "shared/types"
];
async function createFsdStructure(appPath, framework) {
  startSpinner("FSD \uD3F4\uB354 \uAD6C\uC870 \uC0DD\uC131 \uC911...");
  const srcPath = path3.join(appPath, "src");
  if (await fs2.pathExists(srcPath)) {
    await fs2.remove(srcPath);
  }
  for (const layer of FSD_LAYERS) {
    await fs2.ensureDir(path3.join(srcPath, layer));
  }
  await createLayerIndexFiles(srcPath);
  succeedSpinner("FSD \uD3F4\uB354 \uAD6C\uC870 \uC0DD\uC131 \uC644\uB8CC");
}
async function createLayerIndexFiles(srcPath) {
  await fs2.writeFile(
    path3.join(srcPath, "entities/user/index.ts"),
    `export * from './model/store';
export * from './model/types';
`
  );
  await fs2.writeFile(
    path3.join(srcPath, "shared/api/index.ts"),
    `export { apiInstance } from './instance';
`
  );
  await fs2.writeFile(
    path3.join(srcPath, "shared/ui/index.ts"),
    `// \uACF5\uD1B5 UI \uCEF4\uD3EC\uB10C\uD2B8 export
`
  );
  await fs2.writeFile(
    path3.join(srcPath, "shared/lib/index.ts"),
    `// \uC720\uD2F8\uB9AC\uD2F0 \uD568\uC218 export
export const cn = (...classes: (string | undefined | null | false)[]): string => {
  return classes.filter(Boolean).join(' ');
};
`
  );
  await fs2.writeFile(
    path3.join(srcPath, "shared/types/index.ts"),
    `// \uACF5\uD1B5 \uD0C0\uC785 \uC815\uC758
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
  await fs2.writeFile(
    path3.join(srcPath, "shared/config/index.ts"),
    `// \uD658\uACBD \uBCC0\uC218 \uBC0F \uC124\uC815
export const config = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  isDev: process.env.NODE_ENV === 'development',
  isProd: process.env.NODE_ENV === 'production',
} as const;
`
  );
  await fs2.writeFile(
    path3.join(srcPath, "widgets/header/index.ts"),
    `export { Header } from './ui/Header';
`
  );
  await fs2.writeFile(
    path3.join(srcPath, "pages/home/index.ts"),
    `export { HomePage } from './ui/HomePage';
`
  );
}

// src/generators/nextAppRouter.ts
async function setupNextAppRouter(workspacePath) {
  startSpinner("Next.js (App Router) \uC571 \uC0DD\uC131 \uC911...");
  try {
    execSync2("pnpm add -D @nx/next", {
      stdio: "pipe",
      cwd: workspacePath
    });
    execSync2(
      "pnpm nx g @nx/next:application web --directory=apps/web --appDir=true --style=css --e2eTestRunner=none --projectNameAndRootFormat=as-provided",
      {
        stdio: "pipe",
        cwd: workspacePath
      }
    );
    const appPath = path4.join(workspacePath, "apps/web");
    await createFsdStructure(appPath, "next-app-router");
    await createAppRouterFiles(appPath);
    succeedSpinner("Next.js (App Router) \uC571 \uC0DD\uC131 \uC644\uB8CC");
    return appPath;
  } catch (error2) {
    failSpinner("Next.js (App Router) \uC571 \uC0DD\uC131 \uC2E4\uD328");
    throw error2;
  }
}
async function createAppRouterFiles(appPath) {
  const srcPath = path4.join(appPath, "src");
  await fs3.writeFile(
    path4.join(srcPath, "app/layout.tsx"),
    `import type { Metadata } from 'next';
import { Providers } from './providers/Providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'Tech Assignment',
  description: 'FSD + Clean Architecture \uAE30\uBC18 \uD504\uB85C\uC81D\uD2B8',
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
  await fs3.writeFile(
    path4.join(srcPath, "app/page.tsx"),
    `import { HomePage } from '@/pages/home';

export default function Page() {
  return <HomePage />;
}
`
  );
  await fs3.writeFile(
    path4.join(srcPath, "app/globals.css"),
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
  await fs3.writeFile(
    path4.join(srcPath, "app/providers/Providers.tsx"),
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
  await fs3.writeFile(
    path4.join(srcPath, "app/providers/index.ts"),
    `export { Providers } from './Providers';
`
  );
  await fs3.writeFile(
    path4.join(srcPath, "pages/home/ui/HomePage.tsx"),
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
          \uC548\uB155\uD558\uC138\uC694, {userName}\uB2D8!
        </h1>
        <p className="text-gray-600">
          FSD + Clean Architecture \uAE30\uBC18 \uD504\uB85C\uC81D\uD2B8\uC785\uB2C8\uB2E4.
        </p>
      </main>
    </div>
  );
}
`
  );
  await fs3.writeFile(
    path4.join(srcPath, "widgets/header/ui/Header.tsx"),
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
  const tsconfigPath = path4.join(appPath, "tsconfig.json");
  if (await fs3.pathExists(tsconfigPath)) {
    const tsconfig = await fs3.readJson(tsconfigPath);
    tsconfig.compilerOptions = {
      ...tsconfig.compilerOptions,
      baseUrl: ".",
      paths: {
        "@/*": ["./src/*"],
        "@/app/*": ["./src/app/*"],
        "@/pages/*": ["./src/pages/*"],
        "@/widgets/*": ["./src/widgets/*"],
        "@/features/*": ["./src/features/*"],
        "@/entities/*": ["./src/entities/*"],
        "@/shared/*": ["./src/shared/*"]
      }
    };
    await fs3.writeJson(tsconfigPath, tsconfig, { spaces: 2 });
  }
}

// src/generators/nextPageRouter.ts
import { execSync as execSync3 } from "child_process";
import fs4 from "fs-extra";
import path5 from "path";
async function setupNextPageRouter(workspacePath) {
  startSpinner("Next.js (Page Router) \uC571 \uC0DD\uC131 \uC911...");
  try {
    execSync3("pnpm add -D @nx/next", {
      stdio: "pipe",
      cwd: workspacePath
    });
    execSync3(
      "pnpm nx g @nx/next:application web --directory=apps/web --appDir=false --style=css --e2eTestRunner=none --projectNameAndRootFormat=as-provided",
      {
        stdio: "pipe",
        cwd: workspacePath
      }
    );
    const appPath = path5.join(workspacePath, "apps/web");
    await createFsdStructure(appPath, "next-page-router");
    await createPageRouterFiles(appPath);
    succeedSpinner("Next.js (Page Router) \uC571 \uC0DD\uC131 \uC644\uB8CC");
    return appPath;
  } catch (error2) {
    failSpinner("Next.js (Page Router) \uC571 \uC0DD\uC131 \uC2E4\uD328");
    throw error2;
  }
}
async function createPageRouterFiles(appPath) {
  const srcPath = path5.join(appPath, "src");
  const pagesPath = path5.join(srcPath, "pages-router");
  await fs4.ensureDir(pagesPath);
  await fs4.writeFile(
    path5.join(pagesPath, "_app.tsx"),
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
  await fs4.writeFile(
    path5.join(pagesPath, "index.tsx"),
    `import { HomePage } from '@/pages/home';

export default function Page() {
  return <HomePage />;
}
`
  );
  await fs4.ensureDir(path5.join(srcPath, "app"));
  await fs4.writeFile(
    path5.join(srcPath, "app/globals.css"),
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
  await fs4.writeFile(
    path5.join(srcPath, "pages/home/ui/HomePage.tsx"),
    `import { Header } from '@/widgets/header';
import { useUserStore } from '@/entities/user';

export function HomePage() {
  const userName = useUserStore((state) => state.userName);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-4">
          \uC548\uB155\uD558\uC138\uC694, {userName}\uB2D8!
        </h1>
        <p className="text-gray-600">
          FSD + Clean Architecture \uAE30\uBC18 \uD504\uB85C\uC81D\uD2B8\uC785\uB2C8\uB2E4.
        </p>
      </main>
    </div>
  );
}
`
  );
  await fs4.writeFile(
    path5.join(srcPath, "widgets/header/ui/Header.tsx"),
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
  const nextConfigPath = path5.join(appPath, "next.config.js");
  await fs4.writeFile(
    nextConfigPath,
    `// @ts-check

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Page Router\uC6A9 pages \uB514\uB809\uD1A0\uB9AC \uC124\uC815
  pageExtensions: ['tsx', 'ts', 'jsx', 'js'],
};

module.exports = nextConfig;
`
  );
  const tsconfigPath = path5.join(appPath, "tsconfig.json");
  if (await fs4.pathExists(tsconfigPath)) {
    const tsconfig = await fs4.readJson(tsconfigPath);
    tsconfig.compilerOptions = {
      ...tsconfig.compilerOptions,
      baseUrl: ".",
      paths: {
        "@/*": ["./src/*"],
        "@/pages/*": ["./src/pages/*"],
        "@/widgets/*": ["./src/widgets/*"],
        "@/features/*": ["./src/features/*"],
        "@/entities/*": ["./src/entities/*"],
        "@/shared/*": ["./src/shared/*"]
      }
    };
    await fs4.writeJson(tsconfigPath, tsconfig, { spaces: 2 });
  }
}

// src/generators/reactVite.ts
import { execSync as execSync4 } from "child_process";
import fs5 from "fs-extra";
import path6 from "path";
async function setupReactVite(workspacePath) {
  startSpinner("React + Vite \uC571 \uC0DD\uC131 \uC911...");
  try {
    execSync4("pnpm add -D @nx/react @nx/vite", {
      stdio: "pipe",
      cwd: workspacePath
    });
    execSync4(
      "pnpm nx g @nx/react:application web --directory=apps/web --bundler=vite --style=css --e2eTestRunner=none --projectNameAndRootFormat=as-provided",
      {
        stdio: "pipe",
        cwd: workspacePath
      }
    );
    const appPath = path6.join(workspacePath, "apps/web");
    await createFsdStructure(appPath, "react-vite");
    await createReactViteFiles(appPath);
    succeedSpinner("React + Vite \uC571 \uC0DD\uC131 \uC644\uB8CC");
    return appPath;
  } catch (error2) {
    failSpinner("React + Vite \uC571 \uC0DD\uC131 \uC2E4\uD328");
    throw error2;
  }
}
async function createReactViteFiles(appPath) {
  const srcPath = path6.join(appPath, "src");
  await fs5.writeFile(
    path6.join(srcPath, "main.tsx"),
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
  await fs5.writeFile(
    path6.join(srcPath, "app/App.tsx"),
    `import { HomePage } from '@/pages/home';

export function App() {
  return <HomePage />;
}
`
  );
  await fs5.writeFile(
    path6.join(srcPath, "app/globals.css"),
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
  await fs5.writeFile(
    path6.join(srcPath, "pages/home/ui/HomePage.tsx"),
    `import { Header } from '@/widgets/header';
import { useUserStore } from '@/entities/user';

export function HomePage() {
  const userName = useUserStore((state) => state.userName);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-4">
          \uC548\uB155\uD558\uC138\uC694, {userName}\uB2D8!
        </h1>
        <p className="text-gray-600">
          FSD + Clean Architecture \uAE30\uBC18 \uD504\uB85C\uC81D\uD2B8\uC785\uB2C8\uB2E4.
        </p>
      </main>
    </div>
  );
}
`
  );
  await fs5.writeFile(
    path6.join(srcPath, "widgets/header/ui/Header.tsx"),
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
  await fs5.writeFile(
    path6.join(appPath, "index.html"),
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
  const viteConfigPath = path6.join(appPath, "vite.config.ts");
  await fs5.writeFile(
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
  const tsconfigPath = path6.join(appPath, "tsconfig.json");
  if (await fs5.pathExists(tsconfigPath)) {
    const tsconfig = await fs5.readJson(tsconfigPath);
    tsconfig.compilerOptions = {
      ...tsconfig.compilerOptions,
      baseUrl: ".",
      paths: {
        "@/*": ["./src/*"],
        "@/app/*": ["./src/app/*"],
        "@/pages/*": ["./src/pages/*"],
        "@/widgets/*": ["./src/widgets/*"],
        "@/features/*": ["./src/features/*"],
        "@/entities/*": ["./src/entities/*"],
        "@/shared/*": ["./src/shared/*"]
      }
    };
    await fs5.writeJson(tsconfigPath, tsconfig, { spaces: 2 });
  }
}

// src/plugins/axios.ts
import { execSync as execSync5 } from "child_process";
import fs6 from "fs-extra";
import path7 from "path";

// src/plugins/versions.ts
var VERSIONS = {
  // 기본 포함 패키지
  zustand: "^5.0.2",
  tailwindcss: "^3.4.17",
  "@tanstack/react-query": "^5.62.11",
  axios: "^1.7.9",
  // Tailwind 관련
  postcss: "^8.4.49",
  autoprefixer: "^10.4.20",
  // ESLint + Prettier
  eslint: "^9.17.0",
  prettier: "^3.4.2",
  "eslint-config-prettier": "^9.1.0",
  "@typescript-eslint/eslint-plugin": "^8.19.1",
  "@typescript-eslint/parser": "^8.19.1",
  // Husky + lint-staged
  husky: "^9.1.7",
  "lint-staged": "^15.3.0",
  // Testing
  vitest: "^2.1.8",
  "@testing-library/react": "^16.1.0",
  "@testing-library/jest-dom": "^6.6.3",
  jsdom: "^25.0.1",
  // shadcn/ui + Radix
  "@radix-ui/react-slot": "^1.1.1",
  "class-variance-authority": "^0.7.1",
  clsx: "^2.1.1",
  "tailwind-merge": "^2.6.0",
  "lucide-react": "^0.469.0",
  // 프레임워크
  next: "^15.1.3",
  react: "^19.0.0",
  "react-dom": "^19.0.0",
  vite: "^6.0.6",
  // Nx
  nx: "^20.3.2",
  "@nx/next": "^20.3.2",
  "@nx/react": "^20.3.2",
  "@nx/vite": "^20.3.2"
};

// src/plugins/axios.ts
async function setupAxios(workspacePath, appPath) {
  startSpinner("Axios \uC124\uC815 \uC911...");
  execSync5(`pnpm add axios@${VERSIONS.axios}`, {
    stdio: "pipe",
    cwd: workspacePath
  });
  const apiPath = path7.join(appPath, "src/shared/api");
  await fs6.ensureDir(apiPath);
  await fs6.writeFile(
    path7.join(apiPath, "instance.ts"),
    `import axios from 'axios';
import { config } from '@/shared/config';

export const apiInstance = axios.create({
  baseURL: config.apiUrl,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// \uC694\uCCAD \uC778\uD130\uC149\uD130
apiInstance.interceptors.request.use(
  (requestConfig) => {
    // \uD1A0\uD070 \uCD94\uAC00 \uB4F1 \uACF5\uD1B5 \uCC98\uB9AC
    // const token = localStorage.getItem('token');
    // if (token) {
    //   requestConfig.headers.Authorization = \`Bearer \${token}\`;
    // }
    return requestConfig;
  },
  (error) => Promise.reject(error)
);

// \uC751\uB2F5 \uC778\uD130\uC149\uD130
apiInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // \uC5D0\uB7EC \uACF5\uD1B5 \uCC98\uB9AC
    if (error.response?.status === 401) {
      // \uC778\uC99D \uC5D0\uB7EC \uCC98\uB9AC
      // window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
`
  );
  await fs6.writeFile(
    path7.join(apiPath, "index.ts"),
    `export { apiInstance } from './instance';
`
  );
  succeedSpinner("Axios \uC124\uC815 \uC644\uB8CC");
}

// src/plugins/zustand.ts
import { execSync as execSync6 } from "child_process";
import fs7 from "fs-extra";
import path8 from "path";
async function setupZustand(workspacePath, appPath) {
  startSpinner("Zustand \uC124\uC815 \uC911...");
  execSync6(`pnpm add zustand@${VERSIONS.zustand}`, {
    stdio: "pipe",
    cwd: workspacePath
  });
  const userModelPath = path8.join(appPath, "src/entities/user/model");
  await fs7.ensureDir(userModelPath);
  await fs7.writeFile(
    path8.join(userModelPath, "types.ts"),
    `// \uB3C4\uBA54\uC778 \uC5D4\uD2F0\uD2F0 \uD0C0\uC785
export interface User {
  id: string;
  userName: string;
  email: string;
}
`
  );
  await fs7.writeFile(
    path8.join(userModelPath, "store.ts"),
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
  await fs7.writeFile(
    path8.join(appPath, "src/entities/user/index.ts"),
    `export { useUserStore } from './model/store';
export type { User } from './model/types';
`
  );
  succeedSpinner("Zustand \uC124\uC815 \uC644\uB8CC");
}

// src/plugins/tailwind.ts
import { execSync as execSync7 } from "child_process";
import fs8 from "fs-extra";
import path9 from "path";
async function setupTailwind(workspacePath, appPath, framework) {
  startSpinner("Tailwind CSS \uC124\uC815 \uC911...");
  execSync7(
    `pnpm add -D tailwindcss@${VERSIONS.tailwindcss} postcss@${VERSIONS.postcss} autoprefixer@${VERSIONS.autoprefixer}`,
    {
      stdio: "pipe",
      cwd: workspacePath
    }
  );
  const contentPaths = getContentPaths(framework);
  await fs8.writeFile(
    path9.join(appPath, "tailwind.config.ts"),
    `import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
${contentPaths.map((p) => `    '${p}',`).join("\n")}
  ],
  theme: {
    extend: {
      colors: {
        // \uCEE4\uC2A4\uD140 \uCEEC\uB7EC \uCD94\uAC00
      },
    },
  },
  plugins: [],
};

export default config;
`
  );
  await fs8.writeFile(
    path9.join(appPath, "postcss.config.js"),
    `module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`
  );
  succeedSpinner("Tailwind CSS \uC124\uC815 \uC644\uB8CC");
}
function getContentPaths(framework) {
  const basePaths = [
    "./src/**/*.{js,ts,jsx,tsx,mdx}"
  ];
  if (framework.includes("next")) {
    return [
      "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
      "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
      "./src/widgets/**/*.{js,ts,jsx,tsx,mdx}",
      "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
      "./src/entities/**/*.{js,ts,jsx,tsx,mdx}",
      "./src/shared/**/*.{js,ts,jsx,tsx,mdx}"
    ];
  }
  return basePaths;
}

// src/plugins/tanstackQuery.ts
import { execSync as execSync8 } from "child_process";
import fs9 from "fs-extra";
import path10 from "path";
async function setupTanStackQuery(workspacePath, appPath) {
  startSpinner("TanStack Query \uC124\uC815 \uC911...");
  execSync8(`pnpm add @tanstack/react-query@${VERSIONS["@tanstack/react-query"]}`, {
    stdio: "pipe",
    cwd: workspacePath
  });
  const userApiPath = path10.join(appPath, "src/entities/user/api");
  await fs9.ensureDir(userApiPath);
  await fs9.writeFile(
    path10.join(userApiPath, "queries.ts"),
    `import { useQuery } from '@tanstack/react-query';
import { apiInstance } from '@/shared/api';
import type { User } from '../model/types';

// \uC720\uC800 \uC815\uBCF4 \uC870\uD68C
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

// \uC720\uC800 \uBAA9\uB85D \uC870\uD68C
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
  await fs9.writeFile(
    path10.join(userApiPath, "index.ts"),
    `export { useUser, useUsers } from './queries';
`
  );
  await fs9.writeFile(
    path10.join(appPath, "src/entities/user/index.ts"),
    `export { useUserStore } from './model/store';
export type { User } from './model/types';
export { useUser, useUsers } from './api/queries';
`
  );
  succeedSpinner("TanStack Query \uC124\uC815 \uC644\uB8CC");
}

// src/plugins/eslintPrettier.ts
import { execSync as execSync9 } from "child_process";
import fs10 from "fs-extra";
import path11 from "path";
async function setupEslintPrettier(workspacePath, framework) {
  startSpinner("ESLint + Prettier \uC124\uC815 \uC911...");
  const packages = [
    `eslint@${VERSIONS.eslint}`,
    `prettier@${VERSIONS.prettier}`,
    `eslint-config-prettier@${VERSIONS["eslint-config-prettier"]}`,
    `@typescript-eslint/eslint-plugin@${VERSIONS["@typescript-eslint/eslint-plugin"]}`,
    `@typescript-eslint/parser@${VERSIONS["@typescript-eslint/parser"]}`
  ];
  if (framework.includes("next")) {
    packages.push("eslint-config-next");
  }
  execSync9(`pnpm add -D ${packages.join(" ")}`, {
    stdio: "pipe",
    cwd: workspacePath
  });
  const eslintConfig = getEslintConfig(framework);
  await fs10.writeJson(
    path11.join(workspacePath, ".eslintrc.json"),
    eslintConfig,
    { spaces: 2 }
  );
  await fs10.writeJson(
    path11.join(workspacePath, ".prettierrc"),
    {
      semi: true,
      singleQuote: true,
      tabWidth: 2,
      trailingComma: "es5",
      printWidth: 100,
      bracketSpacing: true,
      arrowParens: "always"
    },
    { spaces: 2 }
  );
  await fs10.writeFile(
    path11.join(workspacePath, ".prettierignore"),
    `node_modules
dist
.next
build
coverage
*.min.js
pnpm-lock.yaml
`
  );
  const pkgPath = path11.join(workspacePath, "package.json");
  const pkg = await fs10.readJson(pkgPath);
  pkg.scripts = {
    ...pkg.scripts,
    lint: "eslint . --ext .ts,.tsx,.js,.jsx",
    "lint:fix": "eslint . --ext .ts,.tsx,.js,.jsx --fix",
    format: 'prettier --write "**/*.{ts,tsx,js,jsx,json,md}"',
    "format:check": 'prettier --check "**/*.{ts,tsx,js,jsx,json,md}"'
  };
  await fs10.writeJson(pkgPath, pkg, { spaces: 2 });
  succeedSpinner("ESLint + Prettier \uC124\uC815 \uC644\uB8CC");
}
function getEslintConfig(framework) {
  const baseConfig = {
    root: true,
    parser: "@typescript-eslint/parser",
    parserOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      ecmaFeatures: {
        jsx: true
      }
    },
    plugins: ["@typescript-eslint"],
    extends: [
      "eslint:recommended",
      "plugin:@typescript-eslint/recommended",
      "prettier"
    ],
    rules: {
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/explicit-function-return-type": "off",
      "@typescript-eslint/no-explicit-any": "warn",
      // FSD import 규칙
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            // 상위 레이어에서 하위 레이어만 import 가능
            {
              group: ["@/pages/*", "../pages/*"],
              message: "pages \uB808\uC774\uC5B4\uB294 app\uC5D0\uC11C\uB9CC import \uAC00\uB2A5\uD569\uB2C8\uB2E4."
            }
          ]
        }
      ]
    },
    ignorePatterns: ["node_modules", "dist", ".next", "build"]
  };
  if (framework.includes("next")) {
    return {
      ...baseConfig,
      extends: [
        "eslint:recommended",
        "plugin:@typescript-eslint/recommended",
        "next/core-web-vitals",
        "prettier"
      ]
    };
  }
  return baseConfig;
}

// src/plugins/huskyLintStaged.ts
import { execSync as execSync10 } from "child_process";
import fs11 from "fs-extra";
import path12 from "path";
async function setupHuskyLintStaged(workspacePath) {
  startSpinner("Husky + lint-staged \uC124\uC815 \uC911...");
  execSync10(
    `pnpm add -D husky@${VERSIONS.husky} lint-staged@${VERSIONS["lint-staged"]}`,
    {
      stdio: "pipe",
      cwd: workspacePath
    }
  );
  const huskyPath = path12.join(workspacePath, ".husky");
  await fs11.ensureDir(huskyPath);
  await fs11.writeFile(
    path12.join(huskyPath, "pre-commit"),
    `#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

pnpm lint-staged
`
  );
  execSync10(`chmod +x ${path12.join(huskyPath, "pre-commit")}`, {
    stdio: "pipe",
    cwd: workspacePath
  });
  await fs11.writeJson(
    path12.join(workspacePath, ".lintstagedrc"),
    {
      "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
      "*.{js,jsx}": ["eslint --fix", "prettier --write"],
      "*.{json,md}": ["prettier --write"]
    },
    { spaces: 2 }
  );
  const pkgPath = path12.join(workspacePath, "package.json");
  const pkg = await fs11.readJson(pkgPath);
  pkg.scripts = {
    ...pkg.scripts,
    prepare: "husky"
  };
  await fs11.writeJson(pkgPath, pkg, { spaces: 2 });
  execSync10("pnpm exec husky", {
    stdio: "pipe",
    cwd: workspacePath
  });
  succeedSpinner("Husky + lint-staged \uC124\uC815 \uC644\uB8CC");
}

// src/plugins/vitest.ts
import { execSync as execSync11 } from "child_process";
import fs12 from "fs-extra";
import path13 from "path";
async function setupVitest(workspacePath, appPath, framework) {
  startSpinner("Vitest \uC124\uC815 \uC911...");
  execSync11(
    `pnpm add -D vitest@${VERSIONS.vitest} @testing-library/react@${VERSIONS["@testing-library/react"]} @testing-library/jest-dom@${VERSIONS["@testing-library/jest-dom"]} jsdom@${VERSIONS.jsdom}`,
    {
      stdio: "pipe",
      cwd: workspacePath
    }
  );
  await fs12.writeFile(
    path13.join(appPath, "vitest.config.ts"),
    `import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.{test,spec}.{ts,tsx}', 'src/test/**'],
    },
  },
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
  const testPath = path13.join(appPath, "src/test");
  await fs12.ensureDir(testPath);
  await fs12.writeFile(
    path13.join(testPath, "setup.ts"),
    `import '@testing-library/jest-dom/vitest';
`
  );
  await fs12.writeFile(
    path13.join(appPath, "src/entities/user/model/store.test.ts"),
    `import { describe, it, expect, beforeEach } from 'vitest';
import { useUserStore } from './store';

describe('useUserStore', () => {
  beforeEach(() => {
    // \uC2A4\uD1A0\uC5B4 \uCD08\uAE30\uD654
    useUserStore.setState({ userName: 'seonyeong' });
  });

  it('\uCD08\uAE30 userName\uC774 seonyeong\uC774\uC5B4\uC57C \uD55C\uB2E4', () => {
    const userName = useUserStore.getState().userName;
    expect(userName).toBe('seonyeong');
  });

  it('setUserName\uC73C\uB85C \uC774\uB984\uC744 \uBCC0\uACBD\uD560 \uC218 \uC788\uC5B4\uC57C \uD55C\uB2E4', () => {
    useUserStore.getState().setUserName('newUser');
    const userName = useUserStore.getState().userName;
    expect(userName).toBe('newUser');
  });
});
`
  );
  const pkgPath = path13.join(workspacePath, "package.json");
  const pkg = await fs12.readJson(pkgPath);
  pkg.scripts = {
    ...pkg.scripts,
    test: "vitest",
    "test:run": "vitest run",
    "test:coverage": "vitest run --coverage"
  };
  await fs12.writeJson(pkgPath, pkg, { spaces: 2 });
  succeedSpinner("Vitest \uC124\uC815 \uC644\uB8CC");
}

// src/plugins/shadcnRadix.ts
import { execSync as execSync12 } from "child_process";
import fs13 from "fs-extra";
import path14 from "path";
async function setupShadcnRadix(workspacePath, appPath, framework) {
  startSpinner("shadcn/ui + Radix \uC124\uC815 \uC911...");
  execSync12(
    `pnpm add @radix-ui/react-slot@${VERSIONS["@radix-ui/react-slot"]} class-variance-authority@${VERSIONS["class-variance-authority"]} clsx@${VERSIONS.clsx} tailwind-merge@${VERSIONS["tailwind-merge"]} lucide-react@${VERSIONS["lucide-react"]}`,
    {
      stdio: "pipe",
      cwd: workspacePath
    }
  );
  await fs13.writeFile(
    path14.join(appPath, "src/shared/lib/utils.ts"),
    `import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
`
  );
  await fs13.writeFile(
    path14.join(appPath, "src/shared/lib/index.ts"),
    `export { cn } from './utils';
`
  );
  await fs13.writeJson(
    path14.join(appPath, "components.json"),
    {
      $schema: "https://ui.shadcn.com/schema.json",
      style: "default",
      rsc: framework === "next-app-router",
      tsx: true,
      tailwind: {
        config: "tailwind.config.ts",
        css: framework.includes("next") ? "src/app/globals.css" : "src/app/globals.css",
        baseColor: "neutral",
        cssVariables: true,
        prefix: ""
      },
      aliases: {
        components: "@/shared/ui",
        utils: "@/shared/lib/utils",
        ui: "@/shared/ui",
        lib: "@/shared/lib",
        hooks: "@/shared/hooks"
      }
    },
    { spaces: 2 }
  );
  const uiPath = path14.join(appPath, "src/shared/ui");
  await fs13.ensureDir(uiPath);
  await fs13.writeFile(
    path14.join(uiPath, "button.tsx"),
    `import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90',
        outline: 'border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-md px-8',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
`
  );
  await fs13.writeFile(
    path14.join(uiPath, "index.ts"),
    `export { Button, buttonVariants, type ButtonProps } from './button';
`
  );
  const tailwindConfigPath = path14.join(appPath, "tailwind.config.ts");
  await fs13.writeFile(
    tailwindConfigPath,
    `import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [],
};

export default config;
`
  );
  const globalsCssPath = path14.join(appPath, "src/app/globals.css");
  const existingCss = await fs13.readFile(globalsCssPath, "utf-8");
  const cssVariables = `
@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 0 0% 3.9%;
    --card: 0 0% 100%;
    --card-foreground: 0 0% 3.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 0 0% 3.9%;
    --primary: 0 0% 9%;
    --primary-foreground: 0 0% 98%;
    --secondary: 0 0% 96.1%;
    --secondary-foreground: 0 0% 9%;
    --muted: 0 0% 96.1%;
    --muted-foreground: 0 0% 45.1%;
    --accent: 0 0% 96.1%;
    --accent-foreground: 0 0% 9%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 0 0% 98%;
    --border: 0 0% 89.8%;
    --input: 0 0% 89.8%;
    --ring: 0 0% 3.9%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 0 0% 3.9%;
    --foreground: 0 0% 98%;
    --card: 0 0% 3.9%;
    --card-foreground: 0 0% 98%;
    --popover: 0 0% 3.9%;
    --popover-foreground: 0 0% 98%;
    --primary: 0 0% 98%;
    --primary-foreground: 0 0% 9%;
    --secondary: 0 0% 14.9%;
    --secondary-foreground: 0 0% 98%;
    --muted: 0 0% 14.9%;
    --muted-foreground: 0 0% 63.9%;
    --accent: 0 0% 14.9%;
    --accent-foreground: 0 0% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 0 0% 98%;
    --border: 0 0% 14.9%;
    --input: 0 0% 14.9%;
    --ring: 0 0% 83.1%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
`;
  await fs13.writeFile(globalsCssPath, existingCss + cssVariables);
  succeedSpinner("shadcn/ui + Radix \uC124\uC815 \uC644\uB8CC");
}

// src/plugins/claudeConfig.ts
import fs14 from "fs-extra";
import path15 from "path";
async function setupClaudeConfig(workspacePath, framework) {
  startSpinner("Claude \uC124\uC815 \uBCF5\uC0AC \uC911...");
  const claudePath = path15.join(workspacePath, ".claude");
  const skillsPath = path15.join(claudePath, "skills/feature-planner");
  const docsPath = path15.join(workspacePath, "docs/plans");
  await fs14.ensureDir(skillsPath);
  await fs14.ensureDir(docsPath);
  await fs14.writeFile(
    path15.join(claudePath, "claude.md"),
    getClaludeMd(framework)
  );
  await fs14.writeFile(
    path15.join(skillsPath, "SKILL.md"),
    getSkillMd()
  );
  await fs14.writeFile(
    path15.join(skillsPath, "plan-template.md"),
    getPlanTemplateMd()
  );
  await fs14.writeFile(
    path15.join(docsPath, ".gitkeep"),
    ""
  );
  succeedSpinner("Claude \uC124\uC815 \uBCF5\uC0AC \uC644\uB8CC");
}
function getClaludeMd(framework) {
  const frameworkName = {
    "next-app-router": "Next.js (App Router)",
    "next-page-router": "Next.js (Page Router)",
    "react-vite": "React + Vite"
  }[framework];
  return `# Tech Assignment Project

## Quick Facts

- **Stack**: ${frameworkName}, TypeScript, pnpm
- **Architecture**: FSD (Feature-Sliced Design) + Clean Architecture
- **State Management**: Zustand
- **Server State**: TanStack Query
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS

## FSD Layer Structure

\`\`\`
src/
\u251C\u2500\u2500 app/           # Layer 7: App entry, providers, routing
\u251C\u2500\u2500 pages/         # Layer 6: Page compositions
\u251C\u2500\u2500 widgets/       # Layer 5: Independent UI blocks
\u251C\u2500\u2500 features/      # Layer 4: Business features (Use Cases)
\u251C\u2500\u2500 entities/      # Layer 3: Business entities
\u2514\u2500\u2500 shared/        # Layer 1-2: Shared resources (api, ui, lib, config, types)
\`\`\`

## FSD Import Rules

**CRITICAL**: Upper layers can only import from lower layers.

\`\`\`
app \u2192 pages \u2192 widgets \u2192 features \u2192 entities \u2192 shared
\`\`\`

- \u2705 features can import from entities and shared
- \u2705 entities can import from shared
- \u274C entities CANNOT import from features
- \u274C shared CANNOT import from any other layer

## Key Directories

- \`src/app/providers/\` - QueryClient, global providers
- \`src/entities/user/model/\` - Zustand stores
- \`src/entities/user/api/\` - TanStack Query hooks
- \`src/shared/api/\` - Axios instance
- \`src/shared/ui/\` - Common UI components

## Commands

\`\`\`bash
pnpm dev          # Start dev server
pnpm build        # Production build
pnpm lint         # Run ESLint
pnpm format       # Format with Prettier
pnpm test         # Run tests (if Vitest installed)
\`\`\`

## Skill Activation

- \uAE30\uB2A5 \uAC1C\uBC1C \uACC4\uD68D \u2192 \`/feature-planner\` \uC2A4\uD0AC
- TDD \uAE30\uBC18 \uAC1C\uBC1C \uD50C\uB85C\uC6B0 \uC0AC\uC6A9

## Code Style

- TypeScript strict mode
- No \`any\` - use \`unknown\` instead
- Use early returns
- Zustand stores in \`entities/*/model/\`
- TanStack Query hooks in \`entities/*/api/\`
`;
}
function getSkillMd() {
  return `---
name: feature-planner
description: Creates phase-based feature plans with quality gates and incremental delivery structure. Use when planning features, organizing work, breaking down tasks, creating roadmaps, or structuring development strategy.
---

# Feature Planner

## Purpose
Generate structured, phase-based plans where:
- Each phase delivers complete, runnable functionality
- Quality gates enforce validation before proceeding
- User approves plan before any work begins
- Progress tracked via markdown checkboxes
- Each phase is 1-4 hours maximum

## Planning Workflow

### Step 1: Requirements Analysis
1. Read relevant files to understand codebase architecture
2. Identify dependencies and integration points
3. Assess complexity and risks
4. Determine appropriate scope (small/medium/large)

### Step 2: Phase Breakdown with TDD Integration
Break feature into 3-7 phases where each phase:
- **Test-First**: Write tests BEFORE implementation
- Delivers working, testable functionality
- Takes 1-4 hours maximum
- Follows Red-Green-Refactor cycle
- Has measurable test coverage requirements
- Can be rolled back independently
- Has clear success criteria

### Step 3: Plan Document Creation
Use plan-template.md to generate: \`docs/plans/PLAN_<feature-name>.md\`

### Step 4: User Approval
**CRITICAL**: Use AskUserQuestion to get explicit approval before proceeding.

### Step 5: Document Generation
1. Create \`docs/plans/\` directory if not exists
2. Generate plan document with all checkboxes unchecked
3. Add clear instructions in header about quality gates
4. Inform user of plan location and next steps

## Quality Gate Standards

Each phase MUST validate:
- [ ] Tests written BEFORE production code
- [ ] Red-Green-Refactor cycle followed
- [ ] All existing tests pass
- [ ] Linting passes with no errors
- [ ] Manual testing confirms feature works
`;
}
function getPlanTemplateMd() {
  return `# Implementation Plan: [Feature Name]

**Status**: \u{1F504} In Progress
**Started**: YYYY-MM-DD
**Last Updated**: YYYY-MM-DD

---

**\u26A0\uFE0F CRITICAL INSTRUCTIONS**: After completing each phase:

1. \u2705 Check off completed task checkboxes
2. \u{1F9EA} Run all quality gate validation commands
3. \u26A0\uFE0F Verify ALL quality gate items pass
4. \u{1F4C5} Update "Last Updated" date above
5. \u{1F4DD} Document learnings in Notes section
6. \u27A1\uFE0F Only then proceed to next phase

\u26D4 **DO NOT skip quality gates or proceed with failing checks**

---

## \u{1F4CB} Overview

### Feature Description
[What this feature does and why it's needed]

### Success Criteria
- [ ] Criterion 1
- [ ] Criterion 2

---

## \u{1F680} Implementation Phases

### Phase 1: [Foundation Phase Name]

**Goal**: [Specific working functionality this phase delivers]
**Status**: \u23F3 Pending | \u{1F504} In Progress | \u2705 Complete

#### Tasks

**\u{1F534} RED: Write Failing Tests First**
- [ ] Write unit tests for [specific functionality]

**\u{1F7E2} GREEN: Implement to Make Tests Pass**
- [ ] Implement [component/module]

**\u{1F535} REFACTOR: Clean Up Code**
- [ ] Refactor for code quality

#### Quality Gate \u270B

- [ ] Tests written FIRST and initially failed
- [ ] Production code written to make tests pass
- [ ] All tests pass
- [ ] Linting passes

---

## \u{1F4DD} Notes & Learnings

- [Add insights discovered during implementation]
`;
}

// src/plugins/rootScripts.ts
import fs15 from "fs-extra";
import path16 from "path";
async function addRootScripts(workspacePath, framework) {
  startSpinner("\uB8E8\uD2B8 \uC2A4\uD06C\uB9BD\uD2B8 \uCD94\uAC00 \uC911...");
  const pkgPath = path16.join(workspacePath, "package.json");
  const pkg = await fs15.readJson(pkgPath);
  pkg.scripts = {
    ...pkg.scripts,
    dev: "nx dev web",
    build: "nx build web",
    start: framework.includes("next") ? "nx start web" : "nx preview web"
  };
  await fs15.writeJson(pkgPath, pkg, { spaces: 2 });
  succeedSpinner("\uB8E8\uD2B8 \uC2A4\uD06C\uB9BD\uD2B8 \uCD94\uAC00 \uC644\uB8CC");
}

// src/generators/index.ts
async function createProject(config) {
  const { projectName, framework, options } = config;
  title("\u{1F4E6} \uD504\uB85C\uC81D\uD2B8 \uC0DD\uC131 \uC911...");
  const workspacePath = await createNxWorkspace(config);
  let appPath;
  switch (framework) {
    case "next-app-router":
      appPath = await setupNextAppRouter(workspacePath);
      break;
    case "next-page-router":
      appPath = await setupNextPageRouter(workspacePath);
      break;
    case "react-vite":
      appPath = await setupReactVite(workspacePath);
      break;
    default:
      throw new Error(`Unknown framework: ${framework}`);
  }
  await setupAxios(workspacePath, appPath);
  await setupZustand(workspacePath, appPath);
  await setupTailwind(workspacePath, appPath, framework);
  await setupTanStackQuery(workspacePath, appPath);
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
  await setupClaudeConfig(workspacePath, framework);
  await addRootScripts(workspacePath, framework);
}

// src/index.ts
var program = new Command();
program.name("create-tech-assignment").description("FSD + Clean Architecture \uAE30\uBC18 \uAE30\uC220\uACFC\uC81C\uC6A9 \uBCF4\uC77C\uB7EC\uD50C\uB808\uC774\uD2B8 \uC0DD\uC131\uAE30").version("1.0.0").argument("[project-name]", "\uD504\uB85C\uC81D\uD2B8 \uC774\uB984").action(async (projectName) => {
  try {
    title("\u{1F680} \uAE30\uC220\uACFC\uC81C \uBCF4\uC77C\uB7EC\uD50C\uB808\uC774\uD2B8 \uC0DD\uC131\uAE30");
    console.log(chalk3.gray("FSD (Feature-Sliced Design) + Clean Architecture"));
    console.log(chalk3.gray("pnpm | Zustand | Tailwind CSS | TanStack Query | Axios"));
    console.log();
    const config = await collectProjectInfo(projectName);
    await createProject(config);
    console.log();
    success("\uD504\uB85C\uC81D\uD2B8\uAC00 \uC131\uACF5\uC801\uC73C\uB85C \uC0DD\uC131\uB418\uC5C8\uC2B5\uB2C8\uB2E4!");
    console.log();
    info("\uB2E4\uC74C \uBA85\uB839\uC5B4\uB85C \uC2DC\uC791\uD558\uC138\uC694:");
    console.log();
    console.log(chalk3.cyan(`  cd ${config.projectName}`));
    console.log(chalk3.cyan("  pnpm install"));
    console.log(chalk3.cyan("  pnpm dev"));
    console.log();
    info("\uAE30\uB2A5 \uAC1C\uBC1C \uC2DC feature-planner \uC2A4\uD0AC\uC744 \uC0AC\uC6A9\uD558\uC138\uC694:");
    console.log(chalk3.gray("  Claude Code\uC5D0\uC11C /feature-planner \uC785\uB825"));
    console.log();
  } catch (err) {
    error("\uD504\uB85C\uC81D\uD2B8 \uC0DD\uC131 \uC911 \uC624\uB958\uAC00 \uBC1C\uC0DD\uD588\uC2B5\uB2C8\uB2E4.");
    console.error(err);
    process.exit(1);
  }
});
program.parse();
//# sourceMappingURL=index.js.map