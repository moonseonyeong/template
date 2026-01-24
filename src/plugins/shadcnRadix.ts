import { execSync } from 'child_process';
import fs from 'fs-extra';
import path from 'path';
import type { Framework } from '../types/index.js';
import { startSpinner, succeedSpinner } from '../utils/spinner.js';
import { VERSIONS } from './versions.js';

export async function setupShadcnRadix(
  workspacePath: string,
  appPath: string,
  framework: Framework
): Promise<void> {
  startSpinner('shadcn/ui + Radix 설정 중...');

  // 기본 패키지 설치
  execSync(
    `pnpm add @radix-ui/react-slot@${VERSIONS['@radix-ui/react-slot']} class-variance-authority@${VERSIONS['class-variance-authority']} clsx@${VERSIONS.clsx} tailwind-merge@${VERSIONS['tailwind-merge']} lucide-react@${VERSIONS['lucide-react']}`,
    {
      stdio: 'pipe',
      cwd: workspacePath,
    }
  );

  // shared/lib/utils.ts (cn 함수)
  await fs.writeFile(
    path.join(appPath, 'src/shared/lib/utils.ts'),
    `import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
`
  );

  // shared/lib/index.ts 업데이트
  await fs.writeFile(
    path.join(appPath, 'src/shared/lib/index.ts'),
    `export { cn } from './utils';
`
  );

  // components.json (shadcn 설정)
  await fs.writeJson(
    path.join(appPath, 'components.json'),
    {
      $schema: 'https://ui.shadcn.com/schema.json',
      style: 'default',
      rsc: framework === 'next-app-router',
      tsx: true,
      tailwind: {
        config: 'tailwind.config.ts',
        css: framework.includes('next') ? 'src/app/globals.css' : 'src/app/globals.css',
        baseColor: 'neutral',
        cssVariables: true,
        prefix: '',
      },
      aliases: {
        components: '@/shared/ui',
        utils: '@/shared/lib/utils',
        ui: '@/shared/ui',
        lib: '@/shared/lib',
        hooks: '@/shared/hooks',
      },
    },
    { spaces: 2 }
  );

  // 예제 Button 컴포넌트 생성
  const uiPath = path.join(appPath, 'src/shared/ui');
  await fs.ensureDir(uiPath);

  await fs.writeFile(
    path.join(uiPath, 'button.tsx'),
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

  // shared/ui/index.ts 업데이트
  await fs.writeFile(
    path.join(uiPath, 'index.ts'),
    `export { Button, buttonVariants, type ButtonProps } from './button';
`
  );

  // tailwind.config.ts에 shadcn 테마 추가
  const tailwindConfigPath = path.join(appPath, 'tailwind.config.ts');
  await fs.writeFile(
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

  // globals.css에 CSS 변수 추가
  const globalsCssPath = path.join(appPath, 'src/app/globals.css');
  const existingCss = await fs.readFile(globalsCssPath, 'utf-8');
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

  await fs.writeFile(globalsCssPath, existingCss + cssVariables);

  succeedSpinner('shadcn/ui + Radix 설정 완료');
}
