import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'
const local = (file) => fileURLToPath(new URL(file, import.meta.url))
export default defineConfig(({ mode }) => {
  const profile = mode.endsWith('-profile')
  const control = mode === 'window-profile'
  const version = control
    ? 'window'
    : mode.startsWith('initial')
      ? 'initial'
      : 'optimized'
  const grid = control ? './bench/WindowOnly.jsx' : './' + version + '/Grid.jsx'
  return {
    base: './',
    define: { __VERSION__: JSON.stringify(version), __PROFILE__: profile },
    resolve: {
      alias: [
        { find: '@grid', replacement: local(grid) },
        {
          find: '@chart-engine',
          replacement:
            version === 'optimized'
              ? local('./optimized/chart-engine.js')
              : 'chart.js/auto',
        },
        ...(profile
          ? [{ find: /^react-dom$/, replacement: 'react-dom/profiling' }]
          : []),
      ],
    },
    build: { outDir: 'dist/' + mode, ...(profile ? { minify: false } : {}) },
  }
})
