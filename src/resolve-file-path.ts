import { existsSync, realpathSync } from 'node:fs'
import { isAbsolute, relative, resolve, sep } from 'node:path'

function isOutside(base: string, target: string): boolean {
  const rel = relative(base, target)
  return rel === '' || rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)
}

export function resolveFilePath(file: string, baseDir = process.cwd()): string {
  if (file.trim() === '') {
    throw new Error('File path must not be empty')
  }

  const base = resolve(baseDir)
  const resolved = resolve(base, file)

  if (isOutside(base, resolved)) {
    throw new Error(`File path must be inside ${base}: ${file}`)
  }

  if (existsSync(resolved)) {
    const realBase = realpathSync(base)
    const realResolved = realpathSync(resolved)
    if (isOutside(realBase, realResolved)) {
      throw new Error(`File path must be inside ${base}: ${file}`)
    }
  }

  return resolved
}
