import React, { memo, lazy, Suspense, useMemo, useCallback } from 'react'
import { select, stats } from '../data'
import { Cards, Log, Row } from '../Shared'
import Window from './Window'
const Chart = memo(lazy(() => import('../Chart')))
const StableRow = memo(Row)
const Summary = memo(Cards)
export default function Grid({ scene, query, notes, setNotes, chart }) {
  const rows = useMemo(() => select(scene, query), [scene, query])
  const values = useMemo(() => stats(rows), [rows])
  const edit = useCallback(
    (id, value) => setNotes((old) => ({ ...old, [id]: value })),
    [setNotes],
  )
  return (
    <>
      <Summary values={values} />
      {chart && (
        <Suspense fallback={<p>Loading chart…</p>}>
          <Chart rows={rows} />
        </Suspense>
      )}
      <Log count={rows.length}>
        <Window
          key={scene + query}
          Item={StableRow}
          {...{ rows, notes, edit }}
        />
      </Log>
    </>
  )
}
