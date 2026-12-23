# FlightLab | Assignment 2

A React archive for 3,000 synthetic UAV trials. Compare a full table with an optimized version. A third, window-only control helps isolate the contribution of virtualization.

## Run offline
Extract the full ZIP. With Node.js 22 installed, open a terminal inside Assignment2 and run `node demo.mjs`. Open these two pages in separate tabs.

- [Initial grid](http://127.0.0.1:4173/initial/)
- [Optimized grid](http://127.0.0.1:4173/optimized/)

Stop with Ctrl+C. The full ZIP includes dist. For a GitHub checkout or the source ZIP, build first.

## Build and test
Run the following in Assignment2 with Node.js 22 and npm.

```sh
npm ci
npm test
npm run build
node demo.mjs
```

For development use `npm run dev -- --mode initial` or `npm run dev -- --mode optimized`. Use production builds for loading comparisons. The profile builds enable React's profiling renderer and use readable function names for inspecting flamegraphs.

## Files and assessment evidence
| Criterion | Files and checks |
|---|---|
| Bottlenecks | initial/Grid.jsx, evidence/initial-profiler.png, Chrome metrics in evidence/results.json and first-run Lighthouse reports |
| Rendering | optimized/Grid.jsx, Window.jsx and bounds.js under optimized/, Shared.jsx, window.test.js and bench/WindowOnly.jsx |
| Loading | Chart.jsx, optimized/chart-engine.js and vite.config.js. Compare startup and after arrays in results.json |
| Evaluation | evidence/comparison.csv, evidence/stages.csv, raw measurements and pages 4–6 of the report |
| Documentation | Word report, Defense.md, this guide and automated tests |

## Reproduce measurements
1. Make a working copy if you want to retain the submitted results. The runner overwrites the JSON, dashboard, chart and Lighthouse evidence. The summary script overwrites the two CSV files.
2. Build all five targets with `npm run build`. Run `npm ci --prefix bench` for the separate browser tools. Chrome defaults to the Windows Program Files location. Set CHROME_PATH to the Chrome executable on other installations.
3. Run `node bench/run.mjs`. It starts a temporary local server and runs three rounds. Each round profiles three grids, then measures the two production variants with Chrome and Lighthouse interleaved with the profiles. No extra Lighthouse throttling is applied. Let the command finish before summarizing.
4. Run `node bench/summarize.mjs` to calculate medians and percentage changes from results.json. Reduction equals 100 × (initial − optimized) / initial. The Word report and defense refer to the supplied run. Fresh runs can differ.
5. For the separate profiler screenshots open /initial-profile/, /window-profile/ and /optimized-profile/ on the demo server. Open React DevTools Profiler, start recording after mount, type X in the first note and stop. The supplied captures used React DevTools Inline 6.1.5. Screenshot timings are independent of the three-run medians.
6. With Chrome DevTools Network open, disable cache, filter for JS and reload each production page. Click Compare methods. Only the optimized page requests a second script. Check the chart values against 750/1,500 and 1,000/1,500.

## Behavioral checks
Enter X in F0001, scroll to F3000 and select Crossing. The first row should be visible with X preserved. Search F0002 and then F0002Z for one match and zero matches. Refresh clears all notes. The benchmark checks visibility by comparing row and viewport coordinates, records chart readiness after initialization, and checks chart data. It does not measure physical screen paint for the chart.

## Submission
Keep the entire Assignment2 source folder together. Upload it inside FlightLab alongside the other assignments. Exclude node_modules and dist from Git. The individual Word report is included at the project root.
