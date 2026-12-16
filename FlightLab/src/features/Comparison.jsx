import React from 'react'
import {useTrials} from '../core/store'
import {summary} from '../core/model'

function Bar({method,rows}){
  const {success}=summary(rows)
  return <div className="bar">{method}<meter min="0" max="100" value={success} aria-label={method+' goal rate'}/><b>{success}%</b> · {rows.length} trials</div>
}
export default function Comparison(){
  const {rows}=useTrials()
  return <article><h2>Goal rate by method</h2>
    {[...new Set(rows.map(r=>r.method))].map(m=>
      <Bar key={m} method={m} rows={rows.filter(r=>r.method===m)}/>)}
  </article>
}
