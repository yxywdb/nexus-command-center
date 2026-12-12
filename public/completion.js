// Completion timestamps come from Notion, not page edits.
export function completionTime(value){
 if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/.test(value))return null;
 const n=Date.parse(value);return Number.isFinite(n)?n:null;
}
export const incompleteProject=p=>(p.warnings||[]).some(w=>/读取不完整|匹配有歧义|未读取到对应任务/.test(w));
export const completionKey=m=>completionTime(m.completedAt)!==null?JSON.stringify(["completion",m.id,new Date(completionTime(m.completedAt)).toISOString()]):null;
export function datedCompletions(snapshot,now=Date.now()){
 if(snapshot?.source!=="notion")return [];
 const out=[],ids=new Set();
 for(const p of snapshot.projects||[]){if(incompleteProject(p))continue;for(const c of p.chapters||[])for(const m of c.milestones||[]){
  const at=completionTime(m.completedAt);if(m.status!=="done"||at===null||at>now||ids.has(m.id))continue;
  ids.add(m.id);out.push({p,c,m,at,key:completionKey(m)});
 }}
 return out;
}
export function pendingCompletions(snapshot,baseline,seen,now=Date.now()){
 if(!Number.isFinite(baseline))return [];
 return datedCompletions(snapshot,now).filter(e=>e.at>baseline&&!seen.has(e.key));
}
