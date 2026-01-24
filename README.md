# create-tech-assignment

기술과제용 보일러플레이트 생성 CLI

**FSD (Feature-Sliced Design) + Clean Architecture** 구조로 프로젝트를 자동 생성합니다.

---

## 기본 포함 (필수)

| 패키지 | 버전 | 설명 |
|--------|------|------|
| pnpm | - | 패키지 매니저 (고정) |
| Nx | ^20.x | 모노레포 빌드 시스템 |
| Zustand | ^5.x | 클라이언트 상태관리 |
| TanStack Query | ^5.x | 서버 상태관리 |
| Axios | ^1.7.x | HTTP 클라이언트 |
| Tailwind CSS | ^3.4.x | 유틸리티 CSS |

---

## 설치 및 사용

```bash
# 방법 1: npx로 바로 실행
npx create-tech-assignment

# 방법 2: 글로벌 설치 후 사용
pnpm add -g create-tech-assignment
create-tech-assignment
```

---

## 프롬프트 플로우

```
1. 프로젝트 이름 입력
2. 프레임워크 선택:
   - Next.js App Router (권장)
   - Next.js Page Router
   - React + Vite
3. 추가 옵션 선택 (다중 선택 가능):
   - ESLint + Prettier
   - Husky + lint-staged
   - Vitest
   - shadcn/ui + Radix
4. 확인 후 생성
```

---

## 선택 옵션 상세

### 1. ESLint + Prettier

**설치되는 패키지:**
```json
{
  "devDependencies": {
    "eslint": "^9.17.0",
    "prettier": "^3.4.2",
    "eslint-config-prettier": "^9.1.0",
    "@typescript-eslint/eslint-plugin": "^8.19.1",
    "@typescript-eslint/parser": "^8.19.1",
    "eslint-config-next": "latest"  // Next.js 선택 시
  }
}
```

**생성되는 설정 파일:**

`.eslintrc.json`:
```json
{
  "root": true,
  "parser": "@typescript-eslint/parser",
  "plugins": ["@typescript-eslint"],
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "next/core-web-vitals",  // Next.js인 경우
    "prettier"
  ],
  "rules": {
    "@typescript-eslint/no-unused-vars": ["warn", { "argsIgnorePattern": "^_" }],
    "@typescript-eslint/no-explicit-any": "warn",
    "no-restricted-imports": ["error", {
      "patterns": [
        {
          "group": ["@/pages/*", "../pages/*"],
          "message": "pages 레이어는 app에서만 import 가능합니다."
        }
      ]
    }]
  }
}
```

`.prettierrc`:
```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100,
  "bracketSpacing": true,
  "arrowParens": "always"
}
```

**추가되는 스크립트:**
```json
{
  "scripts": {
    "lint": "eslint . --ext .ts,.tsx,.js,.jsx",
    "lint:fix": "eslint . --ext .ts,.tsx,.js,.jsx --fix",
    "format": "prettier --write \"**/*.{ts,tsx,js,jsx,json,md}\"",
    "format:check": "prettier --check \"**/*.{ts,tsx,js,jsx,json,md}\""
  }
}
```

---

### 2. Husky + lint-staged

**설치되는 패키지:**
```json
{
  "devDependencies": {
    "husky": "^9.1.7",
    "lint-staged": "^15.3.0"
  }
}
```

**생성되는 설정 파일:**

`.husky/pre-commit`:
```bash
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

pnpm lint-staged
```

`.lintstagedrc`:
```json
{
  "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
  "*.{js,jsx}": ["eslint --fix", "prettier --write"],
  "*.{json,md}": ["prettier --write"]
}
```

**동작 방식:**
1. `git commit` 실행 시 자동으로 `pre-commit` 훅 실행
2. 스테이징된 파일만 대상으로 lint-staged 실행
3. ESLint 자동 수정 → Prettier 포맷팅 순으로 실행
4. 에러 발생 시 커밋 중단

---

### 3. Vitest

**설치되는 패키지:**
```json
{
  "devDependencies": {
    "vitest": "^2.1.8",
    "@testing-library/react": "^16.1.0",
    "@testing-library/jest-dom": "^6.6.3",
    "jsdom": "^25.0.1"
  }
}
```

**생성되는 설정 파일:**

`vitest.config.ts`:
```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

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
    },
  },
});
```

**예제 테스트 파일** (`entities/user/model/store.test.ts`):
```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { useUserStore } from './store';

describe('useUserStore', () => {
  beforeEach(() => {
    useUserStore.setState({ userName: 'seonyeong' });
  });

  it('초기 userName이 seonyeong이어야 한다', () => {
    expect(useUserStore.getState().userName).toBe('seonyeong');
  });
});
```

**추가되는 스크립트:**
```json
{
  "scripts": {
    "test": "vitest",
    "test:run": "vitest run",
    "test:coverage": "vitest run --coverage"
  }
}
```

---

### 4. shadcn/ui + Radix

**설치되는 패키지:**
```json
{
  "dependencies": {
    "@radix-ui/react-slot": "^1.1.1",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.6.0",
    "lucide-react": "^0.469.0"
  }
}
```

**생성되는 파일:**

`shared/lib/utils.ts`:
```typescript
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

`shared/ui/button.tsx` (예제 컴포넌트):
```typescript
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-md text-sm font-medium...',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground...',
        destructive: '...',
        outline: '...',
        secondary: '...',
        ghost: '...',
        link: '...',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-md px-8',
        icon: 'h-9 w-9',
      },
    },
  }
);
```

`components.json` (shadcn CLI 설정):
```json
{
  "style": "default",
  "tailwind": {
    "config": "tailwind.config.ts",
    "baseColor": "neutral",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/shared/ui",
    "utils": "@/shared/lib/utils"
  }
}
```

**추가 컴포넌트 설치:**
```bash
# shadcn CLI로 컴포넌트 추가
npx shadcn@latest add button
npx shadcn@latest add input
npx shadcn@latest add dialog
```

---

## 생성되는 프로젝트 구조

```
my-project/
├── apps/web/src/
│   ├── app/                    # Layer 7: 앱 진입점
│   │   ├── providers/          # QueryClientProvider 등
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   │
│   ├── pages/                  # Layer 6: 페이지 조합
│   │   └── home/
│   │       └── ui/HomePage.tsx
│   │
│   ├── widgets/                # Layer 5: 독립적 UI 블록
│   │   └── header/
│   │       └── ui/Header.tsx
│   │
│   ├── features/               # Layer 4: 비즈니스 기능
│   │
│   ├── entities/               # Layer 3: 비즈니스 엔티티
│   │   └── user/
│   │       ├── model/
│   │       │   ├── store.ts    # Zustand 스토어
│   │       │   └── types.ts    # 타입 정의
│   │       ├── api/
│   │       │   └── queries.ts  # TanStack Query 훅
│   │       └── index.ts
│   │
│   └── shared/                 # Layer 1-2: 공유 리소스
│       ├── api/
│       │   └── instance.ts     # Axios 인스턴스
│       ├── ui/                 # 공통 UI (shadcn 선택 시)
│       ├── lib/                # 유틸리티 함수
│       ├── config/             # 환경변수
│       └── types/              # 공통 타입
│
├── .claude/
│   ├── claude.md               # 프로젝트 규칙
│   └── skills/
│       └── feature-planner/    # 기능 계획 스킬
│
├── .husky/                     # Husky 선택 시
├── docs/plans/                 # 계획서 저장
├── nx.json
├── package.json
└── tailwind.config.ts
```

---

## 초기 세팅 예제 코드

### Zustand 스토어 (`entities/user/model/store.ts`)
```typescript
import { create } from 'zustand';

interface UserState {
  userName: string;
  setUserName: (name: string) => void;
}

export const useUserStore = create<UserState>((set) => ({
  userName: 'seonyeong',
  setUserName: (name) => set({ userName: name }),
}));
```

### Axios 인스턴스 (`shared/api/instance.ts`)
```typescript
import axios from 'axios';

export const apiInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// 요청 인터셉터
apiInstance.interceptors.request.use((config) => {
  // 토큰 추가 등
  return config;
});

// 응답 인터셉터
apiInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // 인증 에러 처리
    }
    return Promise.reject(error);
  }
);
```

### TanStack Query 훅 (`entities/user/api/queries.ts`)
```typescript
import { useQuery } from '@tanstack/react-query';
import { apiInstance } from '@/shared/api';

export const useUser = (userId: string) => {
  return useQuery({
    queryKey: ['user', userId],
    queryFn: () => apiInstance.get(`/users/${userId}`).then((res) => res.data),
    enabled: !!userId,
  });
};
```

### Provider 설정 (`app/providers/Providers.tsx`)
```typescript
'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () => new QueryClient({
      defaultOptions: {
        queries: { staleTime: 60 * 1000, retry: 1 },
      },
    })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
```

---

## FSD 레이어 규칙

```
app → pages → widgets → features → entities → shared
```

**상위 레이어는 하위 레이어만 import 가능** (역방향 금지)

| 레이어 | 설명 | import 가능 |
|--------|------|-------------|
| app | 앱 진입점, Provider | pages, widgets, features, entities, shared |
| pages | 페이지 조합 | widgets, features, entities, shared |
| widgets | 독립적 UI 블록 | features, entities, shared |
| features | 비즈니스 기능 | entities, shared |
| entities | 비즈니스 엔티티 | shared |
| shared | 공유 리소스 | 없음 |

---

## 생성 후 실행

```bash
cd my-project
pnpm install
pnpm dev        # 개발 서버 시작
pnpm build      # 프로덕션 빌드
pnpm lint       # ESLint 실행
pnpm test       # Vitest 실행 (선택한 경우)
```

---

## 로컬 개발 (CLI 개발용)

```bash
pnpm install
pnpm build
pnpm link --global
create-tech-assignment my-project
```
