import React, { useEffect, useRef } from 'react'
import Chart from '@chart-engine'
export default function Comparison({ rows }) {
  const canvas = useRef(null)
  useEffect(() => {
    const labels = ['Baseline', 'Candidate']
    const data = labels.map((m) => {
      const group = rows.filter((t) => t.method === m)
      return group.length
        ? (100 * group.filter((t) => t.outcome === 'Goal').length) /
            group.length
        : null
    })
    const chart = new Chart(canvas.current, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Goal rate (%)',
            data,
            backgroundColor: ['#244964', '#087a72'],
          },
        ],
      },
      options: {
        animation: false,
        maintainAspectRatio: false,
        scales: { y: { min: 0, max: 100 } },
      },
    })
    canvas.current.dataset.rates = JSON.stringify(data)
    return () => chart.destroy()
  }, [rows])
  return (
    <article style={{ height: 200 }}>
      <canvas ref={canvas} aria-label="Goal rate by method" />
    </article>
  )
}
