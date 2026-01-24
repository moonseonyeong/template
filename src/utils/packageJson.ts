import fs from 'fs-extra';
import path from 'path';

interface PackageJsonModifier {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  scripts?: Record<string, string>;
}

export async function readPackageJson(projectPath: string): Promise<Record<string, unknown>> {
  const pkgPath = path.join(projectPath, 'package.json');
  return fs.readJson(pkgPath);
}

export async function writePackageJson(
  projectPath: string,
  pkg: Record<string, unknown>
): Promise<void> {
  const pkgPath = path.join(projectPath, 'package.json');
  await fs.writeJson(pkgPath, pkg, { spaces: 2 });
}

export async function modifyPackageJson(
  projectPath: string,
  modifier: PackageJsonModifier
): Promise<void> {
  const pkg = await readPackageJson(projectPath);

  // 의존성 병합
  if (modifier.dependencies) {
    pkg.dependencies = {
      ...(pkg.dependencies as Record<string, string> || {}),
      ...modifier.dependencies,
    };
  }

  if (modifier.devDependencies) {
    pkg.devDependencies = {
      ...(pkg.devDependencies as Record<string, string> || {}),
      ...modifier.devDependencies,
    };
  }

  // 스크립트 병합
  if (modifier.scripts) {
    pkg.scripts = {
      ...(pkg.scripts as Record<string, string> || {}),
      ...modifier.scripts,
    };
  }

  // 알파벳 순 정렬
  if (pkg.dependencies) {
    pkg.dependencies = sortObject(pkg.dependencies as Record<string, string>);
  }
  if (pkg.devDependencies) {
    pkg.devDependencies = sortObject(pkg.devDependencies as Record<string, string>);
  }

  await writePackageJson(projectPath, pkg);
}

function sortObject(obj: Record<string, string>): Record<string, string> {
  return Object.keys(obj)
    .sort()
    .reduce((sorted, key) => {
      sorted[key] = obj[key];
      return sorted;
    }, {} as Record<string, string>);
}
