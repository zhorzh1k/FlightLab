import React, { Profiler, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Grid from '@grid'
import './style.css'

if (__PROFILE__) window.commits = []
if (__PROFILE__) window.rowRenders = 0
function record(id, phase, ms) {
  window.commits.push({ phase, ms, rows: window.rowRenders })
  if (__PROFILE__) window.rowRenders = 0
}
function App() {
  const [scene, setScene] = useState('All')
  const [query, setQuery] = useState('')
  const [notes, setNotes] = useState({})
  const [chart, setChart] = useState(false)
  return (
    <main>
      <header>
        ✈ &nbsp; FLIGHTLAB &nbsp; / &nbsp; {__VERSION__.toUpperCase()}
        <span>SYNTHETIC DATA</span>
      </header>
      <h1>UAV experiment archive</h1>
      <nav>
        {['All', 'Crossing', 'Overtaking', 'Crowded'].map((s) => (
          <button
            key={s}
            aria-pressed={scene === s}
            onClick={() => setScene(s)}
          >
            {s}
          </button>
        ))}
        <input
          aria-label="Find flight"
          placeholder="Find flight ID"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="compare" onClick={() => setChart(!chart)}>
          {chart ? 'Hide chart' : 'Compare methods'}
        </button>
      </nav>
      <Profiler id="Grid" onRender={__PROFILE__ ? record : undefined}>
        <Grid {...{ scene, query, notes, setNotes, chart }} />
      </Profiler>
      <p>
        Notes last until refresh. Scroll inside the log to inspect all matching
        trials.
      </p>
    </main>
  )
}
createRoot(document.getElementById('root')).render(<App />)
