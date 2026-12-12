import {completionKey,pendingCompletions,incompleteProject} from "../completion.js";
import {chapterProgress} from "../domain.js";
const known=m=>["todo","current","in_progress","done"].includes(m.status);
const scope=c=>(c?.milestones||[]).map(m=>[String(m.id),m.weight]).sort((a,b)=>a[0].localeCompare(b[0]));
const sameScope=(a,b)=>JSON.stringify(scope(a))===JSON.stringify(scope(b));
const incomplete=incompleteProject;
const key=(p,c,m)=>completionKey(m)||JSON.stringify([p.id,c.id,m.id]);
export function detectRewards(previous,next,seen=new Set()){
 if(!previous||!next||previous.source!==next.source||next.source!=="notion")return [];
 const events=[];
 const old=new Map((previous.projects||[]).map(p=>[p.id,p]));
 for(const p of next.projects||[]){
  const before=old.get(p.id);if(!before||incomplete(p)||incomplete(before))continue;
  let added=false;
  for(const c of p.chapters||[]){
   const prior=(before.chapters||[]).find(x=>x.id===c.id);
   if(!prior||!prior.milestones?.length||!c.milestones?.length)continue;
   const previousTasks=new Map(prior.milestones.map(m=>[m.id,m]));
   const completed=c.milestones.filter(m=>m.status==="done"&&known(previousTasks.get(m.id)||{})&&previousTasks.get(m.id).status!=="done"&&!seen.has(key(p,c,m)));
   if(!completed.length)continue;
   const stable=sameScope(prior,c);
   const allDone=stable&&c.milestones.every(m=>m.status==="done")&&prior.milestones.some(m=>m.status!=="done");
   const from=stable?chapterProgress(prior)?.current:null,to=stable?chapterProgress(c)?.current:null;
   events.push({kind:allDone?"chapter":completed.length>1?"multiple":"milestone",project:p.name,chapter:c.title,tasks:completed.map(m=>m.title),from:from??null,to:to??null,keys:completed.map(m=>key(p,c,m))});added=true;
  }
  // Only an explicit waiting -> actionable transition, not an inferred task completion.
  const unblockKey=JSON.stringify([p.id,"unblocked",p.syncedAt||p.nextAction||""]);
  if(!added&&before.actionStatus==="external"&&["self","parallel"].includes(p.actionStatus)&&!seen.has(unblockKey))events.push({kind:"unblocked",project:p.name,chapter:"",tasks:[],from:null,to:null,keys:[unblockKey]});
 }
 return events;
}
export function catchUpRewards(snapshot,baseline,seen,now=Date.now()){
 const groups=new Map();
 for(const {p,c,m,key} of pendingCompletions(snapshot,baseline,seen,now)){
  const k=JSON.stringify([p.id,c.id]);if(!groups.has(k))groups.set(k,{kind:"multiple",project:p.name,chapter:c.title,tasks:[],keys:[],from:null,to:null,catchUp:true});
  const e=groups.get(k);e.tasks.push(m.title);e.keys.push(key);
 }
 return [...groups.values()].map(e=>({...e,kind:e.tasks.length===1?"milestone":"multiple"}));
}
export function groupRewards(events){
 if(events.length<=1)return events;
 const tasks=events.flatMap(e=>e.tasks.map(t=>e.project+" · "+t));
 const names=[...new Set(events.map(e=>e.project))];
 return [{kind:"multiple",catchUp:events.some(e=>e.catchUp),project:names.join("、"),chapter:"",tasks,from:null,to:null,keys:events.flatMap(e=>e.keys),details:events.map(e=>({project:e.project,chapter:e.chapter,tasks:e.tasks,kind:e.kind,from:e.from,to:e.to}))}];
}
export const previewEvent={kind:"milestone",project:"Atlas · Demo",chapter:"01 · 最小原型",tasks:["完成可交互原型"],from:40,to:60,keys:[],preview:true};
