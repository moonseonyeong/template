export type Framework = 'next-app-router' | 'next-page-router' | 'react-vite';

export interface ProjectOptions {
  eslintPrettier: boolean;
  huskyLintStaged: boolean;
  vitest: boolean;
  shadcnRadix: boolean;
}

export interface ProjectConfig {
  projectName: string;
  framework: Framework;
  options: ProjectOptions;
}

export interface FrameworkConfig {
  nxPlugin: string;
  generator: string;
  generatorOptions: Record<string, unknown>;
  dependencies: string[];
  devDependencies: string[];
}

export const FRAMEWORK_CONFIGS: Record<Framework, FrameworkConfig> = {
  'next-app-router': {
    nxPlugin: '@nx/next',
    generator: '@nx/next:application',
    generatorOptions: {
      appDir: true,
      style: 'css',
      e2eTestRunner: 'none',
    },
    dependencies: ['next', 'react', 'react-dom'],
    devDependencies: ['@nx/next'],
  },
  'next-page-router': {
    nxPlugin: '@nx/next',
    generator: '@nx/next:application',
    generatorOptions: {
      appDir: false,
      style: 'css',
      e2eTestRunner: 'none',
    },
    dependencies: ['next', 'react', 'react-dom'],
    devDependencies: ['@nx/next'],
  },
  'react-vite': {
    nxPlugin: '@nx/react',
    generator: '@nx/react:application',
    generatorOptions: {
      bundler: 'vite',
      style: 'css',
      e2eTestRunner: 'none',
    },
    dependencies: ['react', 'react-dom'],
    devDependencies: ['@nx/react', '@nx/vite', 'vite'],
  },
};
