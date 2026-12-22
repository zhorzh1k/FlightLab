import React,{memo,lazy,Suspense,useState,useMemo,useCallback} from 'react'
import {select,stats} from '../data'
import {Cards,Log,Row} from '../Shared'
const Chart=memo(lazy(()=>import('../Chart')))
const StableRow=memo(Row)
const Summary=memo(Cards)
const height=44, buffer=5
function Window({rows,notes,edit}){
  const [top,setTop]=useState(0)
  const first=Math.max(0,Math.floor(top/height)-buffer)
  const end=Math.min(rows.length,Math.ceil((top+352)/height)+buffer)
  return <div className="viewport" onScroll={e=>setTop(e.currentTarget.scrollTop)}>
    <div style={{height:rows.length*height}}>
      <div style={{transform:'translateY('+first*height+'px)'}}>
        {rows.slice(first,end).map(t=><StableRow key={t.id} trial={t} note={notes[t.id]||''} edit={edit}/>)}
      </div>
    </div>
  </div>
}
export default function Grid({scene,query,notes,setNotes,chart}){
  const rows=useMemo(()=>select(scene,query),[scene,query])
  const values=useMemo(()=>stats(rows),[rows])
  const edit=useCallback((id,value)=>setNotes(old=>({...old,[id]:value})),[setNotes])
  return <>
    <Summary values={values}/>
    {chart&&<Suspense fallback={<p>Loading chart…</p>}><Chart rows={rows}/></Suspense>}
    <Log count={rows.length}><Window key={scene+query} {...{rows,notes,edit}}/></Log>
  </>
}
