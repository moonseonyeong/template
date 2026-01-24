#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { collectProjectInfo } from './prompts/index.js';
import { createProject } from './generators/index.js';
import { title, error, success, info } from './utils/spinner.js';

const program = new Command();

program
  .name('create-tech-assignment')
  .description('FSD + Clean Architecture 기반 기술과제용 보일러플레이트 생성기')
  .version('1.0.0')
  .argument('[project-name]', '프로젝트 이름')
  .action(async (projectName?: string) => {
    try {
      title('🚀 기술과제 보일러플레이트 생성기');

      console.log(chalk.gray('FSD (Feature-Sliced Design) + Clean Architecture'));
      console.log(chalk.gray('pnpm | Zustand | Tailwind CSS | TanStack Query | Axios'));
      console.log();

      // 프로젝트 정보 수집
      const config = await collectProjectInfo(projectName);

      // 프로젝트 생성
      await createProject(config);

      console.log();
      success('프로젝트가 성공적으로 생성되었습니다!');
      console.log();

      info('다음 명령어로 시작하세요:');
      console.log();
      console.log(chalk.cyan(`  cd ${config.projectName}`));
      console.log(chalk.cyan('  pnpm install'));
      console.log(chalk.cyan('  pnpm dev'));
      console.log();

      info('기능 개발 시 feature-planner 스킬을 사용하세요:');
      console.log(chalk.gray('  Claude Code에서 /feature-planner 입력'));
      console.log();
    } catch (err) {
      error('프로젝트 생성 중 오류가 발생했습니다.');
      console.error(err);
      process.exit(1);
    }
  });

program.parse();
