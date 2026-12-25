import { spawn } from 'node:child_process';

import type { RunCommandOptions, RunCommandResult } from '../types/processing';

/** Safe subprocess runner using argument arrays only (no shell interpolation). */
export function runCommand(
  binary: 'ffmpeg' | 'ffprobe',
  args: readonly string[],
  options: RunCommandOptions = {},
): Promise<RunCommandResult> {
  return new Promise((resolve, reject) => {
    const child = spawn(binary, [...args], {
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: false,
    });

    let stdout = '';
    let stderr = '';
    let settled = false;

    const timer =
      options.timeoutMs && options.timeoutMs > 0
        ? setTimeout(() => {
            if (settled) return;
            settled = true;
            child.kill('SIGKILL');
            reject(new Error(`${binary} timed out after ${options.timeoutMs}ms`));
          }, options.timeoutMs)
        : undefined;

    const onAbort = () => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      child.kill('SIGTERM');
      reject(new Error(`${binary} execution cancelled`));
    };

    if (options.signal) {
      if (options.signal.aborted) {
        onAbort();
        return;
      }
      options.signal.addEventListener('abort', onAbort, { once: true });
    }

    child.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString('utf8');
    });

    child.stderr.on('data', (chunk: Buffer) => {
      const text = chunk.toString('utf8');
      stderr += text;
      if (options.onStderrLine) {
        for (const line of text.split(/\r?\n/)) {
          if (line) options.onStderrLine(line);
        }
      }
    });

    child.on('error', (error) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      options.signal?.removeEventListener('abort', onAbort);
      reject(error);
    });

    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      options.signal?.removeEventListener('abort', onAbort);
      const exitCode = code ?? -1;
      if (exitCode !== 0) {
        reject(new Error(`${binary} exited with code ${exitCode}: ${stderr.slice(-400)}`));
        return;
      }
      resolve({ stdout, stderr, exitCode });
    });
  });
}
