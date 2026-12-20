import assert from 'node:assert/strict'
import test from 'node:test'

import { sortedKeys } from './sort-keys.ts'

await test('sortedKeys sorts keys alphabetically with localeCompare', () => {
  const keys = ['Zebra', 'apple', 'Banana', 'éclair']
  const expected = [...keys].sort((a, b) => a.localeCompare(b))
  const data = Object.fromEntries(keys.map((key) => [key, { id: key }]))

  assert.deepEqual(sortedKeys(data), expected)
  assert.deepEqual(sortedKeys({}), [])
})
