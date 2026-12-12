// Authoritative dated completions plus locally observed legacy transitions.
import {datedCompletions,completionTime} from "./completion.js";
export function journeyDay(now=new Date(),zone){
 const parts=new Intl.DateTimeFormat("en-CA",{...(zone?{timeZone:zone}:{}),year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);
 return ["year","month","day"].map(k=>parts.find(x=>x.type===k).value).join("-");
}
const incomplete=p=>(p.warnings||[]).some(w=>/读取不完整|匹配有歧义|读取失败|未读取到对应任务/.test(w));
const known=m=>["todo","current","in_progress","done"].includes(m?.status);
const id=(...a)=>JSON.stringify(a);
export function observedProgress(previous,next,day,at){
 if(!previous||previous.source!=="notion"||next?.source!=="notion")return [];
 const out=[],old=new Map(previous.projects.map(p=>[p.id,p]));
 for(const p of next.projects){
  const before=old.get(p.id);if(!before||incomplete(before)||incomplete(p))continue;
  for(const c of p.chapters||[]){
   const prior=before.chapters?.find(x=>x.id===c.id);if(!prior?.milestones?.length)continue;
   const priorTasks=new Map(prior.milestones.map(m=>[m.id,m]));
   const tasks=c.milestones||[],completions=tasks.filter(m=>m.status==="done"&&known(priorTasks.get(m.id))&&priorTasks.get(m.id).status!=="done");
   for(const m of completions)out.push({key:id("task",p.id,c.id,m.id),kind:"task",day,at,projectId:p.id,project:p.name,chapterId:c.id,chapter:c.title,taskId:m.id,title:m.title});
   const scope=x=>JSON.stringify(x.map(m=>[m.id,m.weight]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))));
   if(completions.length&&tasks.every(m=>m.status==="done")&&scope(tasks)===scope(prior.milestones))out.push({key:id("chapter",p.id,c.id),kind:"chapter",day,at,projectId:p.id,project:p.name,chapterId:c.id,chapter:c.title,title:c.title});
  }
  if(before.actionStatus==="external"&&["self","parallel"].includes(p.actionStatus))out.push({key:id("unblocked",p.id),kind:"unblocked",day,at,projectId:p.id,project:p.name,title:"恢复可行动"});
 }
 return out;
}
export function mergeJourney(existing,events,day){
 const map=new Map();for(const e of [...existing,...events])if(e?.day===day&&typeof e.key==="string"&&["task","chapter","unblocked"].includes(e.kind)&&!map.has(e.key))map.set(e.key,e);
 return [...map.values()];
}
export function datedJourney(snapshot,day,now=Date.now()){
 return datedCompletions(snapshot,now).filter(e=>journeyDay(new Date(e.at),snapshot.timeZone)===day).map(({p,c,m,at})=>({key:id("task",p.id,c.id,m.id),kind:"task",day,at:new Date(at).toISOString(),projectId:p.id,project:p.name,chapterId:c.id,chapter:c.title,taskId:m.id,title:m.title,authoritative:true}));
}
export function combineJourney(snapshot,observed,day,now=Date.now()){
 const actual=datedJourney(snapshot,day,now);const known=new Map();
 for(const p of snapshot?.projects||[])for(const c of p.chapters||[])for(const m of c.milestones||[])known.set(m.id,m);
 const fallback=observed.filter(e=>{if(e.kind!=="task")return true;const m=known.get(e.taskId);return !m||(m.status==="done"&&completionTime(m.completedAt)===null);});
 return mergeJourney(actual,fallback,day);
}
export function summarizeJourney(events){
 const groups=new Map();for(const e of events){if(!groups.has(e.projectId))groups.set(e.projectId,{id:e.projectId,name:e.project,events:[]});groups.get(e.projectId).events.push(e);}
 return {projects:[...groups.values()],tasks:events.filter(e=>e.kind==="task"),chapters:events.filter(e=>e.kind==="chapter"),unblocked:events.filter(e=>e.kind==="unblocked")};
}
const storageKey="nexus-journey-v1";
let memory=[],storageFailed=false;
export function recordJourney(previous,next,now=new Date()){
 if(next?.source!=="notion")return;
 const day=journeyDay(now,next.timeZone);let existing=memory;
 try{const a=JSON.parse(localStorage.getItem(storageKey));if(Array.isArray(a))existing=[...a,...memory];}catch{storageFailed=true;}
 memory=mergeJourney(existing,observedProgress(previous,next,day,now.toISOString()),day);
 try{localStorage.setItem(storageKey,JSON.stringify(memory));}catch{storageFailed=true;}
}
export function todayJourney(snapshot,now=new Date()){
 const day=journeyDay(now,snapshot?.timeZone);
 if(snapshot?.source==="demo"){
  const examples=[["atlas","a1","1","Atlas · 原型开发","确定需求"],["atlas","a1","2","Atlas · 原型开发","搭建工程"],["orchard","o1","2","Orchard · 合作报告","内部检查"],["harbor","h1","1","Harbor · 资料整理","建立目录"],["demo-2","demo-2-c1","1","Cedar · 实验准备","明确目标"]];
  return {day,demo:true,events:examples.map(([projectId,chapterId,taskId,project,title],i)=>({key:"demo-"+i,kind:"task",day,at:null,projectId,chapterId,taskId,project,title,chapter:"示例章节"}))};
 }
 let a=memory;try{const stored=JSON.parse(localStorage.getItem(storageKey));if(Array.isArray(stored))a=[...stored,...memory];}catch{storageFailed=true;}
 return {day,timeZone:snapshot?.timeZone,demo:false,storageFailed,events:combineJourney(snapshot,a,day,now.getTime())};
}
