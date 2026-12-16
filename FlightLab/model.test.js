import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,reducer,visible,summary} from './src/core/model.js'
import {getRuns} from './src/core/api.js'

test('filtering and recovery retain annotations',async()=>{
  const runs=await getRuns()
  const ready=reducer(initial,{type:'ready',runs})
  assert.deepEqual(summary(runs),{success:58,collision:25,minimum:0})
  const filtered=reducer(ready,{type:'filter',scene:'Crossing'})
  assert.equal(summary(visible(filtered)).success,75)
  const annotated=reducer(filtered,{type:'review',id:1,note:'Inspect'})
  const recovered=reducer(reducer(reducer(annotated,{type:'error'}),{type:'load'}),{type:'ready',runs})
  assert.deepEqual(recovered,annotated)
  assert.deepEqual(initial.notes,{})
})
test('empty sample has no rate',()=>assert.equal(summary([]).success,null))
test('failure is reproducible',()=>assert.rejects(getRuns(true)))
