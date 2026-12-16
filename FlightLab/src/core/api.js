// Paired synthetic records. Columns: ID, scenario, method, outcome, gap (m), elapsed time (s).
const records = [
  [1,'Crossing','Baseline','Collision',0,14],
  [2,'Crossing','Candidate','Goal',0.68,28],
  [3,'Crossing','Baseline','Goal',0.21,24],
  [4,'Crossing','Candidate','Goal',0.82,31],
  [5,'Overtaking','Baseline','Timeout',0.53,60],
  [6,'Overtaking','Candidate','Goal',0.41,37],
  [7,'Overtaking','Baseline','Goal',0.65,30],
  [8,'Overtaking','Candidate','Collision',0,23],
  [9,'Crowded','Baseline','Collision',0,11],
  [10,'Crowded','Candidate','Timeout',0.32,60],
  [11,'Crowded','Baseline','Goal',0.34,46],
  [12,'Crowded','Candidate','Goal',0.57,49]
]

export async function getRuns(fail=false) {
  await new Promise(resolve=>setTimeout(resolve,650))
  if(fail) throw Error('Mock service unavailable')
  return records.map(([id,scene,method,outcome,gap,time])=>({id,scene,method,outcome,gap,time}))
}
