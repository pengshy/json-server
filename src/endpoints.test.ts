import assert from 'node:assert/strict'
import test from 'node:test'

import { sortedEndpointKeys } from './endpoints.ts'

await test('sortedEndpointKeys sorts keys alphabetically', () => {
  const data = { zeta: [], Alpha: [], beta: [], alpha: [] }
  const keys = sortedEndpointKeys(data)

  assert.deepEqual(keys, [...keys].sort((a, b) => a.localeCompare(b)))
  assert.deepEqual(sortedEndpointKeys({ beta: [], alpha: [], gamma: [] }), [
    'alpha',
    'beta',
    'gamma',
  ])
  assert.deepEqual(sortedEndpointKeys({}), [])
})
