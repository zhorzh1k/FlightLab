// All reductions use raw samples before rounding. Exclude incomplete runs.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const results = JSON.parse(fs.readFileSync('evidence/results.json', 'utf8'))
const variants = ['initial', 'window', 'optimized']
for (const variant of variants)
  assert.equal(results[variant]?.length, 3, 'Run all three rounds first')
const median = (values) => values.toSorted((a, b) => a - b)[1]
const bytes = (run, group, field = 'size') =>
  run[group].reduce(
    (sum, name) => sum + run.chunks.find((c) => c.f === name)[field],
    0,
  )
const profile = {
  'Rows at mount': (r) => r.mount.rows,
  'Rows per edit': (r) => r.edit.commits[1].rows,
  'Mount (ms)': (r) => r.mount.commits[0].ms,
  'Edit (ms)': (r) => r.edit.commits[1].ms,
  'DOM elements': (r) => r.mount.nodes,
  'Heap (MB)': (r) =>
    r.metrics.metrics.find((m) => m.name === 'JSHeapUsedSize').value / 1e6,
}
const production = {
  'Entry JS (bytes)': (r) => bytes(r, 'startup'),
  'All JS (bytes)': (r) => bytes(r, 'after'),
  'Entry gzip (bytes)': (r) => bytes(r, 'startup', 'gzip'),
  'First chart (ms)': (r) => r.chartMs,
  'FCP (ms)': (r) => r.audit['first-contentful-paint'],
  'LCP (ms)': (r) => r.audit['largest-contentful-paint'],
  'Blocking (ms)': (r) => r.audit['total-blocking-time'],
  Performance: (r) => r.audit.score,
}
function metric(variant, fn) {
  const samples = results[variant].map(fn)
  assert.ok(samples.every(Number.isFinite))
  return median(samples)
}
const fmt = (n) => Number(n.toFixed(3))
const summary = [['Metric', 'Initial', 'Optimized', 'Reduction']]
for (const [label, fn] of Object.entries({ ...profile, ...production })) {
  const a = metric('initial', fn),
    b = metric('optimized', fn)
  summary.push([
    label,
    fmt(a),
    fmt(b),
    a === 0 ? 'N/A' : ((100 * (a - b)) / a).toFixed(2) + '%',
  ])
}
const stages = [['Metric', ...variants]]
for (const [label, fn] of Object.entries(profile))
  stages.push([label, ...variants.map((v) => fmt(metric(v, fn)))])
for (const [key, rows] of Object.entries({ comparison: summary, stages })) {
  const csv = rows.map((r) => r.join(',')).join('\n') + '\n'
  fs.writeFileSync('evidence/' + key + '.csv', csv)
  console.log(csv)
}
