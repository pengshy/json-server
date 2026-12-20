import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

await test('workflow actions are pinned to full commit SHAs', () => {
  const workflow = readFileSync(
    fileURLToPath(new URL('../.github/workflows/node.js.yml', import.meta.url)),
    'utf-8',
  )
  const uses = [...workflow.matchAll(/^\s*-?\s*uses:\s*(\S+)/gm)].map(
    (match) => match[1],
  )

  assert.ok(uses.length > 0, 'workflow should reference actions')
  for (const action of uses) {
    assert.match(
      action,
      /^[\w.-]+\/[\w.-]+@[0-9a-f]{40}$/,
      `expected full commit SHA for ${action}`,
    )
  }
  assert.ok(
    uses.some((action) => action.startsWith('pnpm/action-setup@')),
    'pnpm/action-setup should remain configured',
  )
})
