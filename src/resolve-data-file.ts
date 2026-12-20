import { isAbsolute, relative, resolve, sep } from 'node:path'

export function resolveDataFile(input: string, baseDir = process.cwd()): string {
  if (input.length === 0 || input.includes('\0')) {
    throw new Error('Invalid data file path')
  }

  const resolved = resolve(baseDir, input)
  const rel = relative(baseDir, resolved)

  if (rel === '' || rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)) {
    throw new Error(`Data file path must be inside ${baseDir}`)
  }

  return resolved
}
