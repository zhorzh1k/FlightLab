// Repeat the original outcome pattern with deterministic variations for load testing.
const scenarios = ['Crossing', 'Overtaking', 'Crowded']
const outcomes = [
  'Collision',
  'Goal',
  'Goal',
  'Goal',
  'Timeout',
  'Goal',
  'Goal',
  'Collision',
  'Collision',
  'Timeout',
  'Goal',
  'Goal',
]
export const trials = Array.from({ length: 3000 }, (_, i) => {
  const outcome = outcomes[i % 12]
  return {
    id: 'F' + String(i + 1).padStart(4, '0'),
    scene: scenarios[Math.floor(i / 4) % 3],
    method: i % 2 ? 'Candidate' : 'Baseline',
    outcome,
    gap: outcome === 'Collision' ? 0 : (((i * 37) % 147) + 10) / 100,
    time: outcome === 'Timeout' ? 60 : 11 + ((i * 13) % 48),
  }
})
export function select(scene, query) {
  return trials.filter(
    (r) =>
      (scene === 'All' || scene === r.scene) &&
      r.id.includes(query.trim().toUpperCase()),
  )
}
export function stats(rows) {
  const goals = rows.filter((r) => r.outcome === 'Goal').length
  const collisions = rows.filter((r) => r.outcome === 'Collision').length
  return [rows.length, goals, collisions, rows.length - goals - collisions]
}
