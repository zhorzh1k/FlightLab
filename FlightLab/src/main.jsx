import React from 'react'
import {createRoot} from 'react-dom/client'
import {Provider,useTrials} from './core/store'
import Overview from './features/Overview'
import Comparison from './features/Comparison'
import Review from './features/Review'
import './style.css'

function App(){
  const {status,reload}=useTrials()
  return <main>
    <header>FLIGHTLAB &nbsp; / &nbsp; UAV RESEARCH <span>Synthetic data</span></header>
    <h1>Dynamic obstacle trials</h1>
    {status==='loading'?<p role="status">Loading trials…</p>:status==='error'?
      <div role="alert">Trial service unavailable. <button onClick={()=>reload()}>Retry</button></div>:
      <><Overview/><Comparison/><Review/><button onClick={()=>reload()}>Reload trials</button> <button onClick={()=>reload(true)}>Simulate API error</button></>}
  </main>
}
createRoot(document.getElementById('root')).render(<Provider><App/></Provider>)
