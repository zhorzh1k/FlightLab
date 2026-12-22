import {defineConfig} from 'vite'
export default defineConfig(({mode})=>{
  const version=mode.startsWith('initial')?'initial':'optimized'
  const profile=mode.endsWith('profile')
  return {base:'./',define:{__VERSION__:JSON.stringify(version)},
    resolve:{alias:[{find:'@grid',replacement:new URL('./'+version+'/Grid.jsx',import.meta.url).pathname.replace(/^\/(\w:)/,'$1')},
      ...(profile?[{find:/^react-dom$/,replacement:'react-dom/profiling'}]:[])]},
    build:{outDir:'dist/'+mode}}
})
