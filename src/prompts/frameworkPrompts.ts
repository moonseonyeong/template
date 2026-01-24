import { select } from '@inquirer/prompts';
import type { Framework } from '../types/index.js';

export async function askFramework(): Promise<Framework> {
  const framework = await select<Framework>({
    message: '프레임워크를 선택하세요:',
    choices: [
      {
        value: 'next-app-router' as const,
        name: 'Next.js (App Router) - 권장',
        description: 'React 19 + App Router + Server Components',
      },
      {
        value: 'next-page-router' as const,
        name: 'Next.js (Page Router)',
        description: 'React 19 + Pages Router (기존 방식)',
      },
      {
        value: 'react-vite' as const,
        name: 'React + Vite',
        description: 'React 19 + Vite (SPA)',
      },
    ],
    default: 'next-app-router',
  });

  return framework;
}
