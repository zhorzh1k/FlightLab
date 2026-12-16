import React from 'react'
import {useTrials} from '../core/store'

export default function Review(){
  const {rows,notes,dispatch}=useTrials()
  const count=rows.filter(r=>notes[r.id]?.trim()).length
  return <article><h2>Trial log · {count} of {rows.length} annotated</h2>
    <p>Notes stay in this tab until you refresh the page.</p>
    <div style={{overflowX:'auto'}}><table>
      <thead><tr>{['ID','Scenario','Method','Outcome','Gap (m)','Time (s)','Review note'].map(h=><th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map(r=><tr key={r.id}>
        <td>F{r.id}</td><td>{r.scene}</td><td>{r.method}</td><td className={r.outcome}>{r.outcome}</td>
        <td>{r.gap.toFixed(2)}</td><td>{r.time}</td>
        <td><input aria-label={'Note F'+r.id} placeholder="Add a note" value={notes[r.id]||''}
          onChange={e=>dispatch({type:'review',id:r.id,note:e.target.value})}/></td>
      </tr>)}</tbody>
    </table></div></article>
}
