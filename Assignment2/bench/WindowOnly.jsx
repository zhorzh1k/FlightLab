// Experimental control. Same work as the baseline except for the row window.
import React from 'react'
import { select, stats } from '../data'
import { Cards, Log, Row } from '../Shared'
import Chart from '../Chart'
import Window from '../optimized/Window'
export default function Grid({ scene, query, notes, setNotes, chart }) {
  const rows = select(scene, query)
  const edit = (id, value) => setNotes((old) => ({ ...old, [id]: value }))
  return (
    <>
      <Cards values={stats(rows)} />
      {chart && <Chart rows={rows} />}
      <Log count={rows.length}>
        <Window key={scene + query} Item={Row} {...{ rows, notes, edit }} />
      </Log>
    </>
  )
}
