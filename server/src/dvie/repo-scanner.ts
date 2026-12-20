import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export type WorkspaceName = 'shared' | 'server' | 'client';

export interface SubdirScan {
  readonly name: string;
  readonly fileCount: number;
}

export interface WorkspaceScan {
  readonly workspace: WorkspaceName;
  readonly totalFiles: number;
  readonly rootFiles: number;
  readonly subdirs: readonly SubdirScan[];
}

const SOURCE_EXTENSIONS = new Set(['.ts', '.tsx', '.css']);

function isWorkspaceRoot(dir: string): boolean {
  return (
    existsSync(path.join(dir, 'shared', 'src')) &&
    existsSync(path.join(dir, 'server', 'src')) &&
    existsSync(path.join(dir, 'client', 'src'))
  );
}

export function resolveRepoRoot(startDir?: string): string {
  const seeds = [startDir, path.dirname(fileURLToPath(import.meta.url)), process.cwd()].filter(
    (d): d is string => typeof d === 'string' && d.length > 0,
  );

  for (const seed of seeds) {
    let cursor = path.resolve(seed);
    for (let depth = 0; depth < 8; depth += 1) {
      if (isWorkspaceRoot(cursor)) {
        return cursor;
      }
      const parent = path.dirname(cursor);
      if (parent === cursor) break;
      cursor = parent;
    }
  }
  return process.cwd();
}

function countSourceFilesRecursive(dir: string): number {
  let count = 0;
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const info = statSync(full);
    if (info.isDirectory()) {
      count += countSourceFilesRecursive(full);
    } else if (SOURCE_EXTENSIONS.has(path.extname(entry))) {
      count += 1;
    }
  }
  return count;
}

export function scanWorkspaceSource(repoRoot: string, workspace: WorkspaceName): WorkspaceScan {
  const srcDir = path.join(repoRoot, workspace, 'src');
  if (!existsSync(srcDir)) {
    return { workspace, totalFiles: 0, rootFiles: 0, subdirs: [] };
  }

  let rootFiles = 0;
  const subdirs: SubdirScan[] = [];
  for (const entry of readdirSync(srcDir).sort((a, b) => a.localeCompare(b))) {
    const full = path.join(srcDir, entry);
    const info = statSync(full);
    if (info.isDirectory()) {
      subdirs.push({ name: entry, fileCount: countSourceFilesRecursive(full) });
    } else if (SOURCE_EXTENSIONS.has(path.extname(entry))) {
      rootFiles += 1;
    }
  }

  const totalFiles = rootFiles + subdirs.reduce((sum, item) => sum + item.fileCount, 0);
  return { workspace, totalFiles, rootFiles, subdirs };
}
