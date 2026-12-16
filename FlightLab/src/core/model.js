export const initial = {status:'loading', runs:[], scene:'All', notes:{}}

export function reducer(state, action) {
  switch(action.type) {
    case 'load': return {...state,status:'loading'}
    case 'ready': return {...state,status:'ready',runs:action.runs}
    case 'error': return {...state,status:'error'}
    case 'filter': return {...state,scene:action.scene}
    case 'review': return {...state,notes:{...state.notes,[action.id]:action.note}}
    default: throw Error('Unknown action')
  }
}

export function visible(state) {
  return state.runs.filter(r=>state.scene==='All'||r.scene===state.scene)
}

export function summary(rows) {
  const rate = outcome => rows.length ? Math.round(100*rows.filter(r=>r.outcome===outcome).length/rows.length) : null
  return {success:rate('Goal'), collision:rate('Collision'),
    minimum:rows.length ? Math.min(...rows.map(r=>r.gap)) : null}
}
