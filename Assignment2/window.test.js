import test from 'node:test'
import assert from 'node:assert/strict'
import { bounds, rowHeight, viewportHeight } from './optimized/bounds.js'
test('short and empty lists', () => {
  assert.deepEqual(bounds(0, 0), [0, 0])
  assert.deepEqual(bounds(5000, 4), [0, 4])
})
test('first and final viewport', () => {
  assert.deepEqual(bounds(0, 3000), [0, 13])
  assert.deepEqual(bounds(132000, 3000), [2987, 3000])
})
test('all visible rows are covered at partial scroll positions', () => {
  for (let top = 0; top < 3000 * rowHeight - viewportHeight; top += 17) {
    const [first, end] = bounds(top, 3000)
    assert.ok(first <= Math.floor(top / rowHeight))
    assert.ok(end >= Math.ceil((top + viewportHeight) / rowHeight))
    assert.ok(end - first <= 19)
  }
})
