# FlightLab | Assignment 1

React SPA for reviewing synthetic UAV trials in dynamic environments. No hardware or credentials required.

## Run
Use Node.js 22 and npm. From the folder containing package.json run:

```sh
npm ci
npm test
npm run dev
```

Open the local URL printed by Vite. Stop with Ctrl+C. Run `npm run build` to produce dist/. The separate FlightLab.html is an offline snapshot of the production build. Rebuild after source changes.

## Source map
- src/main.jsx mounts the provider and handles loading, failure and success.
- src/core/api.js supplies asynchronous trial fixtures and a deliberate rejection.
- src/core/model.js holds the reducer, scenario selector and metric calculations.
- src/core/store.jsx injects the service and exports useTrials.
- src/features/Overview.jsx selects scenarios and displays summary metrics.
- src/features/Comparison.jsx groups visible trials and renders a Bar per method.
- src/features/Review.jsx edits session notes keyed by trial ID.
- src/style.css controls responsive layout. model.test.js uses the Node test runner.

## Manual check
Choose Crossing. Expect 4 trials, 75% success and 25% collisions. Annotate F1. Switch to Crowded and back. Simulate API error and retry. F1 should retain the note. Browser refresh clears all notes.

## Repository
The source folder can be pushed to an empty GitHub repository. Exclude node_modules and dist as specified in .gitignore. The report, diagram and defense guide accompany the source in the submission archive.
