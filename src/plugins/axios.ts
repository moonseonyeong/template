import { execSync } from 'child_process';
import fs from 'fs-extra';
import path from 'path';
import { startSpinner, succeedSpinner } from '../utils/spinner.js';
import { VERSIONS } from './versions.js';

export async function setupAxios(
  workspacePath: string,
  appPath: string
): Promise<void> {
  startSpinner('Axios 설정 중...');

  // 패키지 설치
  execSync(`pnpm add axios@${VERSIONS.axios}`, {
    stdio: 'pipe',
    cwd: workspacePath,
  });

  // shared/api/instance.ts 생성
  const apiPath = path.join(appPath, 'src/shared/api');
  await fs.ensureDir(apiPath);

  await fs.writeFile(
    path.join(apiPath, 'instance.ts'),
    `import axios from 'axios';
import { config } from '@/shared/config';

export const apiInstance = axios.create({
  baseURL: config.apiUrl,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터
apiInstance.interceptors.request.use(
  (requestConfig) => {
    // 토큰 추가 등 공통 처리
    // const token = localStorage.getItem('token');
    // if (token) {
    //   requestConfig.headers.Authorization = \`Bearer \${token}\`;
    // }
    return requestConfig;
  },
  (error) => Promise.reject(error)
);

// 응답 인터셉터
apiInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // 에러 공통 처리
    if (error.response?.status === 401) {
      // 인증 에러 처리
      // window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
`
  );

  // shared/api/index.ts 업데이트
  await fs.writeFile(
    path.join(apiPath, 'index.ts'),
    `export { apiInstance } from './instance';
`
  );

  succeedSpinner('Axios 설정 완료');
}
