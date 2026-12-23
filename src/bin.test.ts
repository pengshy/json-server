import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const binPath = fileURLToPath(new URL('./bin.ts', import.meta.url))

function runBin(args: string[], cwd: string) {
  return spawnSync(process.execPath, ['--experimental-strip-types', binPath, ...args], {
    cwd,
    encoding: 'utf-8',
  })
}

await test('bin rejects file paths that traverse outside the working directory', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'json-server-bin-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))

  const workDir = join(root, 'work')
  mkdirSync(workDir)
  writeFileSync(join(root, 'outside.json'), '{}')

  for (const arg of [join('..', 'outside.json'), join(root, 'outside.json')]) {
    const result = runBin([arg], workDir)
    assert.equal(result.status, 1)
    assert.match(result.stdout, /Invalid data file path/)
  }
})

await test('bin accepts file paths inside the working directory', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'json-server-bin-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))

  const result = runBin(['db.json'], root)
  assert.equal(result.status, 1)
  assert.match(result.stdout, /File .*db\.json not found/)

  const nestedResult = runBin([join('data', 'db.json')], root)
  assert.equal(nestedResult.status, 1)
  assert.match(nestedResult.stdout, /File .*db\.json not found/)
})
