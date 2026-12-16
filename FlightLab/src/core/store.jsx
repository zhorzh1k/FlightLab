import React,{createContext,useContext,useEffect,useReducer,useRef} from 'react'
import {initial,reducer,visible} from './model.js'
import {getRuns} from './api.js'

const Store=createContext(null)
export const useTrials=()=>useContext(Store)

export function Provider({children,fetchRuns=getRuns}) {
  const [state,dispatch]=useReducer(reducer,initial)
  const version=useRef(0)
  async function reload(fail=false) {
    const current=++version.current
    dispatch({type:'load'})
    try {
      const runs=await fetchRuns(fail)
      if(current===version.current) dispatch({type:'ready',runs})
    } catch {
      if(current===version.current) dispatch({type:'error'})
    }
  }
  useEffect(()=>{reload(); return ()=>{version.current++}},[fetchRuns])
  return <Store.Provider value={{...state,rows:visible(state),dispatch,reload}}>{children}</Store.Provider>
}
