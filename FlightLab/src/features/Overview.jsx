import React from 'react'
import {useTrials} from '../core/store'
import {summary} from '../core/model'

export default function Overview(){
  const {rows,scene,runs,dispatch}=useTrials()
  const {success,collision,minimum}=summary(rows)
  return <>
    <nav>{['All',...new Set(runs.map(r=>r.scene))].map(s=>
      <button key={s} aria-pressed={scene===s} onClick={()=>dispatch({type:'filter',scene:s})}>{s}</button>)}</nav>
    <section>{[['Trials',rows.length],['Goal reached',success+'%'],['Collision rate',collision+'%'],['Min. clearance',minimum+' m']].map(([label,value])=>
      <article key={label}>{label}<strong>{rows.length?value:'—'}</strong></article>)}</section>
  </>
}
