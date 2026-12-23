import React from 'react'
export function Cards({ values }) {
  return (
    <section>
      {['Trials', 'Goals', 'Collisions', 'Timeouts'].map((label, i) => (
        <article key={label}>
          {label}
          <strong>{values[i].toLocaleString('en-US')}</strong>
        </article>
      ))}
    </section>
  )
}
export function Row({ trial: t, note, edit, index }) {
  if (__PROFILE__) window.rowRenders++
  return (
    <div className="line" role="row" aria-rowindex={index + 2}>
      {[t.id, t.scene, t.method, t.outcome, t.gap.toFixed(2), t.time].map(
        (v, i) => (
          <span role="cell" key={i} className={i === 3 ? v : ''}>
            {v}
          </span>
        ),
      )}
      <span role="cell">
        <input
          aria-label={'Note ' + t.id}
          value={note}
          placeholder="Add note"
          onChange={(e) => edit(t.id, e.target.value)}
        />
      </span>
    </div>
  )
}
export function Log({ children, count }) {
  return (
    <div className="scroll">
      <div role="table" aria-label="Trials" aria-rowcount={count + 1}>
        <div role="row" aria-rowindex={1} className="line head">
          {[
            'ID',
            'Scenario',
            'Method',
            'Outcome',
            'Gap (m)',
            'Time (s)',
            'Review note',
          ].map((h) => (
            <span key={h} role="columnheader">
              {h}
            </span>
          ))}
        </div>
        {children}
        {!count && <p>No matching trials</p>}
      </div>
    </div>
  )
}
