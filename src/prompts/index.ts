import { askProjectName } from './projectPrompts.js';
import { askFramework } from './frameworkPrompts.js';
import { askOptions, confirmConfig } from './optionsPrompts.js';
import type { ProjectConfig } from '../types/index.js';

export async function collectProjectInfo(defaultProjectName?: string): Promise<ProjectConfig> {
  // Step 1: 프로젝트 이름
  const projectName = await askProjectName(defaultProjectName);

  // Step 2: 프레임워크 선택
  const framework = await askFramework();

  // Step 3: 추가 옵션 선택
  const options = await askOptions(framework);

  // Step 4: 설정 확인
  const confirmed = await confirmConfig(projectName, framework, options);

  if (!confirmed) {
    console.log('프로젝트 생성이 취소되었습니다.');
    process.exit(0);
  }

  return {
    projectName,
    framework,
    options,
  };
}
