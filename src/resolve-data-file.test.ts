import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import test from 'node:test'

import { resolveDataFile } from './resolve-data-file.ts'

const baseDir = resolve('sandbox')

await test('resolveDataFile resolves paths inside the base directory', () => {
  assert.equal(resolveDataFile('db.json', baseDir), resolve(baseDir, 'db.json'))
  assert.equal(resolveDataFile('nested/db.json', baseDir), resolve(baseDir, 'nested/db.json'))
  assert.equal(resolveDataFile(resolve(baseDir, 'db.json'), baseDir), resolve(baseDir, 'db.json'))
  assert.equal(resolveDataFile('..db.json', baseDir), resolve(baseDir, '..db.json'))
})

await test('resolveDataFile rejects path traversal and invalid paths', () => {
  assert.throws(() => resolveDataFile('../db.json', baseDir), /must be inside/)
  assert.throws(() => resolveDataFile('nested/../../db.json', baseDir), /must be inside/)
  assert.throws(() => resolveDataFile('../sandbox-other/db.json', baseDir), /must be inside/)
  assert.throws(() => resolveDataFile('..', baseDir), /must be inside/)
  assert.throws(() => resolveDataFile('.', baseDir), /must be inside/)
  assert.throws(
    () => resolveDataFile(resolve(baseDir, '../outside.json'), baseDir),
    /must be inside/,
  )
  assert.throws(() => resolveDataFile('', baseDir), /Invalid data file path/)
  assert.throws(() => resolveDataFile('db\0.json', baseDir), /Invalid data file path/)
})
