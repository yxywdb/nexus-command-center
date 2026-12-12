// Shared, read-only task presentation rules.
export function questState(project,m){
 if(m.status==="done")return {kind:"done",icon:"✓",label:"已完成"};
 if(m.status==="in_progress")return {kind:"in-progress",icon:"◐",label:"进行中"};
 if(m.status==="current"){
  if(project.actionStatus==="external")return {kind:"waiting",icon:"⌛",label:"等待外部条件"};
  if(["self","parallel"].includes(project.actionStatus))return {kind:"ready",icon:"!",label:"当前任务"};
  return {kind:"neutral",icon:"•",label:"当前任务 · 行动状态待确认"};
 }
 return {kind:m.status==="todo"?"todo":"neutral",icon:"○",label:m.status==="todo"?"未开始":"状态待确认"};
}
// Count only objectives that add information to the compact tracker.
export function trackerSteps(m,action){
 const norm=s=>String(s||"").normalize("NFKC").replace(/\s+/g,"").replace(/[。；;，,！!]+$/,"");
 const excluded=new Set(["",norm(action),norm(m?.title)]);
 const steps=[...new Set((m?.steps||[]).map(s=>s.trim()))].filter(s=>!excluded.has(norm(s)));
 return {preview:steps.slice(0,3),remaining:steps.slice(3)};
}
export function questNumber(m){
 if(/^M\d+\b/i.test(m.title||""))return "";
 return Number.isFinite(m.order)?"M"+String(m.order).padStart(2,"0"):"";
}
export function questPath(p,c,m){return "#/quest/"+[p.id,c.id,m.id].map(encodeURIComponent).join("/");}
export function findQuest(projects,route){
 const segments=route.slice(8).split("/");if(segments.length!==3)return null;
 try{const [pid,cid,mid]=segments.map(decodeURIComponent),p=projects.find(p=>p.id===pid),c=p?.chapters?.find(c=>c.id===cid),m=c?.milestones?.find(m=>m.id===mid);return m?{p,c,m}:null;}catch{return null;}
}
export function questReward(project,c,m){
 const ms=c.milestones||[];
 if(c.id!==project.currentChapterId||m.status!=="current"||ms.some(x=>!["done","todo","current","in_progress"].includes(x.status)||!Number.isFinite(x.weight)||x.weight<0))return null;
 const total=ms.reduce((s,x)=>s+x.weight,0);if(total<=0)return null;
 const done=ms.filter(x=>x.status==="done").reduce((s,x)=>s+x.weight,0);
 const from=Math.round(done/total*100),to=Math.round((done+m.weight)/total*100);
 const next=ms.slice(ms.indexOf(m)+1).find(x=>x.status==="todo"||x.status==="current"||x.status==="in_progress");
 return {from,to,gain:to-from,next:next?.title??null,chapterComplete:ms.every(x=>x===m||x.status==="done")};
}
export function safeLink(value){try{const u=new URL(value);return ["https:","http:"].includes(u.protocol)&&!u.username&&!u.password?u.href:null;}catch{return null;}}
