import ejs from 'ejs';
import fs from 'fs-extra';
import path from 'path';
import { globby } from 'globby';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// CLI 루트 디렉토리 (dist 상위)
const CLI_ROOT = path.resolve(__dirname, '../..');

export function getTemplatesDir(): string {
  return path.join(CLI_ROOT, 'templates');
}

export async function renderTemplate(
  templatePath: string,
  outputPath: string,
  data: Record<string, unknown>
): Promise<void> {
  const fullTemplatePath = path.join(getTemplatesDir(), templatePath);
  const template = await fs.readFile(fullTemplatePath, 'utf-8');
  const rendered = ejs.render(template, data);

  await fs.ensureDir(path.dirname(outputPath));
  await fs.writeFile(outputPath, rendered, 'utf-8');
}

export async function copyTemplate(
  templatePath: string,
  outputPath: string
): Promise<void> {
  const fullTemplatePath = path.join(getTemplatesDir(), templatePath);
  await fs.ensureDir(path.dirname(outputPath));
  await fs.copy(fullTemplatePath, outputPath);
}

export async function copyTemplateDir(
  templateDir: string,
  outputDir: string,
  data?: Record<string, unknown>
): Promise<void> {
  const fullTemplateDir = path.join(getTemplatesDir(), templateDir);

  // 모든 파일 찾기
  const files = await globby('**/*', {
    cwd: fullTemplateDir,
    dot: true,
  });

  for (const file of files) {
    const srcPath = path.join(fullTemplateDir, file);
    const stat = await fs.stat(srcPath);

    if (!stat.isFile()) continue;

    // .ejs 파일은 렌더링, 그 외는 복사
    if (file.endsWith('.ejs') && data) {
      const destFile = file.replace(/\.ejs$/, '');
      const destPath = path.join(outputDir, destFile);
      await renderTemplate(path.join(templateDir, file), destPath, data);
    } else {
      const destPath = path.join(outputDir, file);
      await fs.ensureDir(path.dirname(destPath));
      await fs.copy(srcPath, destPath);
    }
  }
}

export async function writeFile(
  filePath: string,
  content: string
): Promise<void> {
  await fs.ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, content, 'utf-8');
}
