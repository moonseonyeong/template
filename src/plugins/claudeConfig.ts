import fs from 'fs-extra';
import path from 'path';
import type { Framework } from '../types/index.js';
import { startSpinner, succeedSpinner } from '../utils/spinner.js';

export async function setupClaudeConfig(
  workspacePath: string,
  framework: Framework
): Promise<void> {
  startSpinner('Claude 설정 복사 중...');

  const claudePath = path.join(workspacePath, '.claude');
  const skillsPath = path.join(claudePath, 'skills/feature-planner');
  const docsPath = path.join(workspacePath, 'docs/plans');

  await fs.ensureDir(skillsPath);
  await fs.ensureDir(docsPath);

  // claude.md
  await fs.writeFile(
    path.join(claudePath, 'claude.md'),
    getClaludeMd(framework)
  );

  // feature-planner 스킬 SKILL.md
  await fs.writeFile(
    path.join(skillsPath, 'SKILL.md'),
    getSkillMd()
  );

  // feature-planner plan-template.md
  await fs.writeFile(
    path.join(skillsPath, 'plan-template.md'),
    getPlanTemplateMd()
  );

  // docs/plans/.gitkeep
  await fs.writeFile(
    path.join(docsPath, '.gitkeep'),
    ''
  );

  succeedSpinner('Claude 설정 복사 완료');
}

function getClaludeMd(framework: Framework): string {
  const frameworkName = {
    'next-app-router': 'Next.js (App Router)',
    'next-page-router': 'Next.js (Page Router)',
    'react-vite': 'React + Vite',
  }[framework];

  return `# Tech Assignment Project

## Quick Facts

- **Stack**: ${frameworkName}, TypeScript, pnpm
- **Architecture**: FSD (Feature-Sliced Design) + Clean Architecture
- **State Management**: Zustand
- **Server State**: TanStack Query
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS

## FSD Layer Structure

\`\`\`
src/
├── app/           # Layer 7: App entry, providers, routing
├── pages/         # Layer 6: Page compositions
├── widgets/       # Layer 5: Independent UI blocks
├── features/      # Layer 4: Business features (Use Cases)
├── entities/      # Layer 3: Business entities
└── shared/        # Layer 1-2: Shared resources (api, ui, lib, config, types)
\`\`\`

## FSD Import Rules

**CRITICAL**: Upper layers can only import from lower layers.

\`\`\`
app → pages → widgets → features → entities → shared
\`\`\`

- ✅ features can import from entities and shared
- ✅ entities can import from shared
- ❌ entities CANNOT import from features
- ❌ shared CANNOT import from any other layer

## Key Directories

- \`src/app/providers/\` - QueryClient, global providers
- \`src/entities/user/model/\` - Zustand stores
- \`src/entities/user/api/\` - TanStack Query hooks
- \`src/shared/api/\` - Axios instance
- \`src/shared/ui/\` - Common UI components

## Commands

\`\`\`bash
pnpm dev          # Start dev server
pnpm build        # Production build
pnpm lint         # Run ESLint
pnpm format       # Format with Prettier
pnpm test         # Run tests (if Vitest installed)
\`\`\`

## Skill Activation

- 기능 개발 계획 → \`/feature-planner\` 스킬
- TDD 기반 개발 플로우 사용

## Code Style

- TypeScript strict mode
- No \`any\` - use \`unknown\` instead
- Use early returns
- Zustand stores in \`entities/*/model/\`
- TanStack Query hooks in \`entities/*/api/\`
`;
}

function getSkillMd(): string {
  return `---
name: feature-planner
description: Creates phase-based feature plans with quality gates and incremental delivery structure. Use when planning features, organizing work, breaking down tasks, creating roadmaps, or structuring development strategy.
---

# Feature Planner

## Purpose
Generate structured, phase-based plans where:
- Each phase delivers complete, runnable functionality
- Quality gates enforce validation before proceeding
- User approves plan before any work begins
- Progress tracked via markdown checkboxes
- Each phase is 1-4 hours maximum

## Planning Workflow

### Step 1: Requirements Analysis
1. Read relevant files to understand codebase architecture
2. Identify dependencies and integration points
3. Assess complexity and risks
4. Determine appropriate scope (small/medium/large)

### Step 2: Phase Breakdown with TDD Integration
Break feature into 3-7 phases where each phase:
- **Test-First**: Write tests BEFORE implementation
- Delivers working, testable functionality
- Takes 1-4 hours maximum
- Follows Red-Green-Refactor cycle
- Has measurable test coverage requirements
- Can be rolled back independently
- Has clear success criteria

### Step 3: Plan Document Creation
Use plan-template.md to generate: \`docs/plans/PLAN_<feature-name>.md\`

### Step 4: User Approval
**CRITICAL**: Use AskUserQuestion to get explicit approval before proceeding.

### Step 5: Document Generation
1. Create \`docs/plans/\` directory if not exists
2. Generate plan document with all checkboxes unchecked
3. Add clear instructions in header about quality gates
4. Inform user of plan location and next steps

## Quality Gate Standards

Each phase MUST validate:
- [ ] Tests written BEFORE production code
- [ ] Red-Green-Refactor cycle followed
- [ ] All existing tests pass
- [ ] Linting passes with no errors
- [ ] Manual testing confirms feature works
`;
}

function getPlanTemplateMd(): string {
  return `# Implementation Plan: [Feature Name]

**Status**: 🔄 In Progress
**Started**: YYYY-MM-DD
**Last Updated**: YYYY-MM-DD

---

**⚠️ CRITICAL INSTRUCTIONS**: After completing each phase:

1. ✅ Check off completed task checkboxes
2. 🧪 Run all quality gate validation commands
3. ⚠️ Verify ALL quality gate items pass
4. 📅 Update "Last Updated" date above
5. 📝 Document learnings in Notes section
6. ➡️ Only then proceed to next phase

⛔ **DO NOT skip quality gates or proceed with failing checks**

---

## 📋 Overview

### Feature Description
[What this feature does and why it's needed]

### Success Criteria
- [ ] Criterion 1
- [ ] Criterion 2

---

## 🚀 Implementation Phases

### Phase 1: [Foundation Phase Name]

**Goal**: [Specific working functionality this phase delivers]
**Status**: ⏳ Pending | 🔄 In Progress | ✅ Complete

#### Tasks

**🔴 RED: Write Failing Tests First**
- [ ] Write unit tests for [specific functionality]

**🟢 GREEN: Implement to Make Tests Pass**
- [ ] Implement [component/module]

**🔵 REFACTOR: Clean Up Code**
- [ ] Refactor for code quality

#### Quality Gate ✋

- [ ] Tests written FIRST and initially failed
- [ ] Production code written to make tests pass
- [ ] All tests pass
- [ ] Linting passes

---

## 📝 Notes & Learnings

- [Add insights discovered during implementation]
`;
}
