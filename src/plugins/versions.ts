// 중앙 집중식 패키지 버전 관리
// 버전 업데이트 시 이 파일만 수정하면 됨

export const VERSIONS = {
  // 기본 포함 패키지
  zustand: '^5.0.2',
  tailwindcss: '^3.4.17',
  '@tanstack/react-query': '^5.62.11',
  axios: '^1.7.9',

  // Tailwind 관련
  postcss: '^8.4.49',
  autoprefixer: '^10.4.20',

  // ESLint + Prettier
  eslint: '^9.17.0',
  prettier: '^3.4.2',
  'eslint-config-prettier': '^9.1.0',
  '@typescript-eslint/eslint-plugin': '^8.19.1',
  '@typescript-eslint/parser': '^8.19.1',

  // Husky + lint-staged
  husky: '^9.1.7',
  'lint-staged': '^15.3.0',

  // Testing
  vitest: '^2.1.8',
  '@testing-library/react': '^16.1.0',
  '@testing-library/jest-dom': '^6.6.3',
  jsdom: '^25.0.1',

  // shadcn/ui + Radix
  '@radix-ui/react-slot': '^1.1.1',
  'class-variance-authority': '^0.7.1',
  clsx: '^2.1.1',
  'tailwind-merge': '^2.6.0',
  'lucide-react': '^0.469.0',

  // 프레임워크
  next: '^15.1.3',
  react: '^19.0.0',
  'react-dom': '^19.0.0',
  vite: '^6.0.6',

  // Nx
  nx: '^20.3.2',
  '@nx/next': '^20.3.2',
  '@nx/react': '^20.3.2',
  '@nx/vite': '^20.3.2',
} as const;

export type PackageName = keyof typeof VERSIONS;
