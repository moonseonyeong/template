import { input } from '@inquirer/prompts';
import fs from 'fs-extra';
import path from 'path';

export async function askProjectName(defaultName?: string): Promise<string> {
  const projectName = await input({
    message: '프로젝트 이름을 입력하세요:',
    default: defaultName || 'my-tech-assignment',
    validate: (value) => {
      if (!value.trim()) {
        return '프로젝트 이름을 입력해주세요.';
      }

      // npm 패키지 이름 규칙 검증
      const validNameRegex = /^(?:@[a-z0-9-*~][a-z0-9-*._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;
      if (!validNameRegex.test(value)) {
        return '올바른 프로젝트 이름을 입력해주세요. (소문자, 숫자, 하이픈만 사용 가능)';
      }

      // 디렉토리 존재 여부 확인
      const targetDir = path.resolve(process.cwd(), value);
      if (fs.existsSync(targetDir)) {
        return `'${value}' 디렉토리가 이미 존재합니다.`;
      }

      return true;
    },
  });

  return projectName;
}
