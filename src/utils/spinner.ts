import ora, { type Ora } from 'ora';
import chalk from 'chalk';

let currentSpinner: Ora | null = null;

export function startSpinner(text: string): Ora {
  if (currentSpinner) {
    currentSpinner.stop();
  }
  currentSpinner = ora(text).start();
  return currentSpinner;
}

export function succeedSpinner(text?: string): void {
  if (currentSpinner) {
    currentSpinner.succeed(text);
    currentSpinner = null;
  }
}

export function failSpinner(text?: string): void {
  if (currentSpinner) {
    currentSpinner.fail(text);
    currentSpinner = null;
  }
}

export function stopSpinner(): void {
  if (currentSpinner) {
    currentSpinner.stop();
    currentSpinner = null;
  }
}

export function log(message: string): void {
  stopSpinner();
  console.log(message);
}

export function success(message: string): void {
  stopSpinner();
  console.log(chalk.green('✓'), message);
}

export function error(message: string): void {
  stopSpinner();
  console.log(chalk.red('✗'), message);
}

export function info(message: string): void {
  stopSpinner();
  console.log(chalk.blue('ℹ'), message);
}

export function warn(message: string): void {
  stopSpinner();
  console.log(chalk.yellow('⚠'), message);
}

export function title(message: string): void {
  stopSpinner();
  console.log();
  console.log(chalk.bold.cyan(message));
  console.log();
}
