import test from 'node:test'
import assert from 'node:assert/strict'
import { select, stats, trials } from './data.js'
test('complete dataset', () =>
  assert.deepEqual(stats(trials), [3000, 1750, 750, 500]))
test('crossing', () =>
  assert.deepEqual(stats(select('Crossing', '')), [1000, 750, 250, 0]))
test('last flight', () => assert.equal(select('All', 'f3000').length, 1))
test('empty', () =>
  assert.deepEqual(stats(select('All', 'missing')), [0, 0, 0, 0]))
