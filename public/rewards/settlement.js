// Browser-local delivery ledger, independent of Notion facts and daily review.
// Persist pending and acknowledged together, so reload cannot lose an undated
// completion between observation and settlement. Legacy receipts migrate in.
const validKey=k=>typeof k==="string"&&k.length>0;
export function mergeSettlement(left={},right={}){
 const acknowledged=[...new Set([...(Array.isArray(left?.acknowledged)?left.acknowledged:[]),...(Array.isArray(right?.acknowledged)?right.acknowledged:[])].filter(validKey))];
 const used=new Set(acknowledged),pending=[];
 for(const e of [...(Array.isArray(left?.pending)?left.pending:[]),...(Array.isArray(right?.pending)?right.pending:[])]){
  if(!e||typeof e.project!=="string"||!Array.isArray(e.keys)||!Array.isArray(e.tasks)||!["milestone","multiple","chapter","unblocked"].includes(e.kind))continue;
  const isTask=e.kind!=="unblocked";if(isTask&&e.tasks.length!==e.keys.length)continue;
  if(!isTask&&(e.tasks.length!==0||e.keys.length!==1))continue;
  const keys=[],tasks=[];
  for(let i=0;i<e.keys.length;i++){const k=e.keys[i];if(!validKey(k)||used.has(k)||(isTask&&typeof e.tasks[i]!=="string"))continue;used.add(k);keys.push(k);if(isTask)tasks.push(e.tasks[i]);}
  if(!keys.length)continue;
  const partial=keys.length!==e.keys.length;
  pending.push({...e,keys,tasks,kind:partial&&isTask?(tasks.length>1?"multiple":"milestone"):e.kind,from:partial?null:e.from,to:partial?null:e.to});
 }
 return {acknowledged,pending};
}
export function excludedKeys(ledger){return new Set([...ledger.acknowledged,...ledger.pending.flatMap(e=>e.keys)]);}
export function pendingCount(ledger){return ledger.pending.reduce((n,e)=>n+e.keys.length,0);}
export function settleLedger(ledger){
 return {events:ledger.pending,ledger:{acknowledged:[...new Set([...ledger.acknowledged,...ledger.pending.flatMap(e=>e.keys)])],pending:[]}};
}
