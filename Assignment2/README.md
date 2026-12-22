# FlightLab | Assignment 2

Compare the same 3,000 synthetic UAV trial records in two React grids. All recorded measurements are in evidence/. The six-page report and Defense.md accompany the code.

## Offline demo
Extract the full archive. With Node.js 22 installed, open a terminal in this folder and run `node demo.mjs`. Open both pages in separate tabs.

- http://127.0.0.1:4173/initial/
- http://127.0.0.1:4173/optimized/

Stop the server with Ctrl+C. The ZIP includes dist for offline use. The Git repository excludes generated builds. If dist is missing, build first.

## Build from source
Run `npm ci`, `npm test`, then `npm run build`. Run `node demo.mjs` to serve the results. For development run `npm run dev -- --mode initial` or `npm run dev -- --mode optimized`.

Vite selects initial/Grid.jsx or optimized/Grid.jsx at build time. Shared.jsx provides the rows, cards and table shell. data.js owns fixtures and calculations. Chart.jsx wraps Chart.js. main.jsx includes React Profiler instrumentation. ReactDOM profiling is enabled only in the two -profile builds.

## Reproduce
1. Preserve the supplied evidence before rerunning. The runner replaces results.json, Lighthouse reports and dashboard captures.
2. From the project root build all four variants. Install the separate tools via `npm ci --prefix bench`. Chrome defaults to the Windows Program Files path. Set CHROME_PATH for another location.
3. Run `node bench/run.mjs`. The benchmark starts its own local server. Three runs per build record runtime metrics, initial resources and a one-character edit. Take the median per metric and calculate 100 × (initial − optimized) / initial. The static comparison.csv and report document the original measurements.
4. To repeat the separate React DevTools captures, run the demo server and open /initial-profile/ and /optimized-profile/. Open React DevTools Profiler, start recording after load, type X into F0001, then stop. The supplied profiler screenshots use React DevTools Inline 6.1.5. Minified component names can differ by build.
5. In Chrome DevTools Network disable cache and reload each production page. Filter for JS. Click Compare methods. Only the optimized page should fetch a new Chart chunk. For scrolling, jump to the final row F3000 and back. Check that annotations survive filtering. Browser refresh clears notes.

## Evidence
The first-run Lighthouse HTML reports open locally. Their PNG previews and the two React profiler flamegraphs are separate from the raw three-run measurements. results.json contains browser version, Chrome DevTools metrics, React commit timings, row counts, chunk sizes and Lighthouse audit values. The test environment used localhost, no Lighthouse throttling and synthetic records. Scores and timings vary by device.

## GitHub
Use a separate Assignment2 directory in the FlightLab repository. Include initial, optimized, bench, evidence and the root source, report and documentation. Exclude node_modules and dist. The two source variants require the shared root files.
