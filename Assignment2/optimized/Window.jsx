import React, { useState } from 'react'
import { bounds, rowHeight, viewportHeight } from './bounds'
export default function Window({ rows, notes, edit, Item }) {
  const [top, setTop] = useState(0)
  const [first, end] = bounds(top, rows.length)
  // Full spacer gives the scrollbar its range. Only the buffered slice mounts.
  return (
    <div
      className="viewport"
      style={{ height: viewportHeight }}
      onScroll={(e) => setTop(e.currentTarget.scrollTop)}
    >
      <div style={{ height: rows.length * rowHeight }}>
        <div style={{ transform: 'translateY(' + first * rowHeight + 'px)' }}>
          {rows.slice(first, end).map((t, i) => (
            <Item
              key={t.id}
              index={first + i}
              trial={t}
              note={notes[t.id] || ''}
              edit={edit}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
