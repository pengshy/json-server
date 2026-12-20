import assert from 'node:assert/strict'
import { mkdirSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

import { temporaryDirectory } from 'tempy'

import { resolveFilePath } from './resolve-file-path.ts'

await test('resolveFilePath', async (t) => {
  const base = temporaryDirectory()
  const dataDir = join(base, 'data')
  mkdirSync(dataDir)
  const dbFile = join(dataDir, 'db.json')
  writeFileSync(dbFile, '{}')

  await t.test('resolves paths inside the base directory', () => {
    assert.equal(resolveFilePath('data/db.json', base), dbFile)
  })

  await t.test('allows traversal that stays inside the base directory', () => {
    assert.equal(resolveFilePath('data/../data/db.json', base), dbFile)
  })

  await t.test('rejects relative traversal outside the base directory', () => {
    assert.throws(() => resolveFilePath('../outside.json', base), /must be inside/)
  })

  await t.test('rejects absolute paths outside the base directory', () => {
    assert.throws(() => resolveFilePath('/etc/passwd', base), /must be inside/)
  })

  await t.test('rejects empty paths', () => {
    assert.throws(() => resolveFilePath('   ', base), /must not be empty/)
  })

  await t.test('rejects the base directory itself', () => {
    assert.throws(() => resolveFilePath('.', base), /must be inside/)
  })

  await t.test('rejects symlinks pointing outside the base directory', (t) => {
    const outside = temporaryDirectory()
    const target = join(outside, 'secret.json')
    writeFileSync(target, '{}')
    const link = join(base, 'link.json')
    try {
      symlinkSync(target, link)
    } catch {
      t.skip('symlinks are not available on this system')
      return
    }

    assert.throws(() => resolveFilePath('link.json', base), /must be inside/)
  })
})
