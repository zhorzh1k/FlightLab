import React from 'react'
import { select, stats } from '../data'
import { Cards, Log, Row } from '../Shared'
import Chart from '../Chart'
export default function Grid({ scene, query, notes, setNotes, chart }) {
  const rows = select(scene, query)
  const edit = (id, value) => setNotes((old) => ({ ...old, [id]: value }))
  return (
    <>
      <Cards values={stats(rows)} />
      {chart && <Chart rows={rows} />}
      <Log count={rows.length}>
        <div className="viewport" key={scene + query}>
          {rows.map((t, i) => (
            <Row
              index={i}
              key={t.id}
              trial={t}
              note={notes[t.id] || ''}
              edit={edit}
            />
          ))}
        </div>
      </Log>
    </>
  )
}
