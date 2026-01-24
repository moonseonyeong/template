import { checkbox, confirm } from '@inquirer/prompts';
import chalk from 'chalk';
import type { ProjectOptions, Framework } from '../types/index.js';

type OptionKey = keyof ProjectOptions;

interface OptionChoice {
  value: OptionKey;
  name: string;
  checked: boolean;
}

export async function askOptions(framework: Framework): Promise<ProjectOptions> {
  // 기본 포함 항목 안내
  console.log();
  console.log(chalk.blue('ℹ'), chalk.bold('기본 포함 항목:'));
  console.log(chalk.gray('  ✓ Zustand (상태관리)'));
  console.log(chalk.gray('  ✓ Tailwind CSS (스타일링)'));
  console.log(chalk.gray('  ✓ TanStack Query (서버 상태)'));
  console.log(chalk.gray('  ✓ Axios (HTTP 클라이언트)'));
  console.log();

  const choices: OptionChoice[] = [
    {
      value: 'eslintPrettier',
      name: 'ESLint + Prettier (코드 품질 & 포맷팅)',
      checked: true,
    },
    {
      value: 'huskyLintStaged',
      name: 'Husky + lint-staged (커밋 전 자동 검사)',
      checked: true,
    },
    {
      value: 'vitest',
      name: 'Vitest (단위 테스트)',
      checked: false,
    },
    {
      value: 'shadcnRadix',
      name: 'shadcn/ui + Radix (UI 컴포넌트)',
      checked: false,
    },
  ];

  const selected = await checkbox<OptionKey>({
    message: '추가할 도구를 선택하세요:',
    choices: choices.map((c) => ({
      value: c.value,
      name: c.name,
      checked: c.checked,
    })),
  });

  return {
    eslintPrettier: selected.includes('eslintPrettier'),
    huskyLintStaged: selected.includes('huskyLintStaged'),
    vitest: selected.includes('vitest'),
    shadcnRadix: selected.includes('shadcnRadix'),
  };
}

export async function confirmConfig(
  projectName: string,
  framework: Framework,
  options: ProjectOptions
): Promise<boolean> {
  console.log();
  console.log(chalk.bold('📋 생성할 프로젝트 설정:'));
  console.log();
  console.log(`  ${chalk.gray('이름:')} ${chalk.cyan(projectName)}`);
  console.log(`  ${chalk.gray('프레임워크:')} ${chalk.cyan(formatFramework(framework))}`);
  console.log(`  ${chalk.gray('패키지 매니저:')} ${chalk.cyan('pnpm')}`);
  console.log(`  ${chalk.gray('폴더 구조:')} ${chalk.cyan('FSD + Clean Architecture')}`);
  console.log();

  const selectedOptions = Object.entries(options)
    .filter(([, value]) => value)
    .map(([key]) => formatOption(key as OptionKey));

  if (selectedOptions.length > 0) {
    console.log(`  ${chalk.gray('추가 도구:')} ${chalk.cyan(selectedOptions.join(', '))}`);
    console.log();
  }

  const confirmed = await confirm({
    message: '이대로 진행하시겠습니까?',
    default: true,
  });

  return confirmed;
}

function formatFramework(framework: Framework): string {
  const names: Record<Framework, string> = {
    'next-app-router': 'Next.js (App Router)',
    'next-page-router': 'Next.js (Page Router)',
    'react-vite': 'React + Vite',
  };
  return names[framework];
}

function formatOption(key: OptionKey): string {
  const names: Record<OptionKey, string> = {
    eslintPrettier: 'ESLint + Prettier',
    huskyLintStaged: 'Husky',
    vitest: 'Vitest',
    shadcnRadix: 'shadcn/ui',
  };
  return names[key];
}
