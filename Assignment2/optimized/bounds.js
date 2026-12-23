export const rowHeight = 44
export const viewportHeight = 8 * rowHeight
const buffer = 5
export function bounds(top, count) {
  const offset = Math.min(
    Math.max(top, 0),
    Math.max(0, count * rowHeight - viewportHeight),
  )
  return [
    Math.max(0, Math.floor(offset / rowHeight) - buffer),
    Math.min(count, Math.ceil((offset + viewportHeight) / rowHeight) + buffer),
  ]
}
