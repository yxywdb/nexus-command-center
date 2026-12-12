import {summarizeJourney} from "../journey.js";
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const link=(label,href)=>{const a=el("a","",label);a.href=href;return a;};
const taskLink=e=>link(e.title,"#/quest/"+[e.projectId,e.chapterId,e.taskId].map(encodeURIComponent).join("/"));
const time=(e,zone)=>e.at?new Date(e.at).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit",...(zone?{timeZone:zone}:{})}):"示例";
function scopeText(j){return j.demo?"DEMO · 虚构今日回顾":j.storageFailed?"本地记录无法持久化；Notion 完成时间仍可读取。":"任务优先按 Notion 完成时间统计；无时间戳任务、章节完成与恢复行动仅保留本机当日观察记录。未记录的历史不补造。";}
export function completionList(j){const n=el("div","journey-completions");const tasks=summarizeJourney(j.events).tasks;if(!tasks.length)n.append(el("p","muted","今天暂无有记录的完成任务。"));for(const e of [...tasks].reverse()){const r=el("div","journey-completion");r.append(el("span","journey-check","✓"),el("small","muted",e.project+" · "+time(e,j.timeZone)),taskLink(e));n.append(r);}n.append(el("p","muted journey-scope",scopeText(j)),link("查看今日回顾","#/review"));return n;}
export function reviewPage(j,{animate=true}={}){
 const r=el("section","journey-page");const data=summarizeJourney(j.events);r.append(el("div","journey-kicker","TODAY'S JOURNEY · "+j.day),el("h1","journey-heading",data.projects.length?"今天走了很远。":"今天也有属于自己的节奏。"),el("p","muted journey-scope",scopeText(j)));
 const skip=el("button","journey-skip","跳过动画（双击页面也可）");skip.type="button";r.append(skip);
 const stats=el("div","journey-stats");const values=[];
 for(const [label,value] of [["推进的项目",data.projects.length],["完成的任务",data.tasks.length],["完成的章节",data.chapters.length],["恢复可行动",data.unblocked.length]]){const card=el("div","journey-stat");const number=el("strong","journey-number",String(value));card.append(el("span","muted",label),number);stats.append(card);values.push({number,value});}r.append(stats);
 const cards=el("div","journey-cards");
 for(const p of data.projects){const card=el("article","journey-card");card.append(el("h2","",p.name));for(const e of p.events){const row=el("div","journey-item");row.append(el("span","journey-check",e.kind==="unblocked"?"↗":"✓"),e.kind==="task"?taskLink(e):el("span","",e.kind==="chapter"?"章节完成："+e.title:e.title));if(e.chapter&&e.kind==="task")row.append(el("small","muted",e.chapter));card.append(row);}cards.append(card);}if(!data.projects.length)cards.append(el("p","muted","今天尚无可核实的新完成记录。"));r.append(cards);
 const note=el("div","journey-note");note.append(el("p","","You've done enough for today."),el("p","","剩下的事情，明天再继续也可以。"));r.append(note);
 let frame=0,finished=false;
 function finish(){finished=true;cancelAnimationFrame(frame);for(const {number,value} of values)number.textContent=String(value);r.classList.remove("journey-animating");skip.hidden=true;}
 skip.onclick=finish;r.addEventListener("dblclick",e=>{if(!e.target.closest("a,button"))finish();});
 if(!animate||matchMedia("(prefers-reduced-motion: reduce)").matches){finish();return r;}
 r.classList.add("journey-animating");const items=[...cards.children];const interval=Math.min(280,1800/Math.max(1,items.length));items.forEach((c,i)=>c.style.setProperty("--reveal-delay",(900+i*interval)+"ms"));note.style.setProperty("--reveal-delay",(1200+items.length*interval)+"ms");note.addEventListener("animationend",finish,{once:true});const start=performance.now();
 for(const {number} of values)number.textContent="0";
 function tick(now){if(finished||!r.isConnected)return;const t=Math.min(1,(now-start)/850);for(const {number,value} of values)number.textContent=String(Math.round(value*(1-(1-t)**3)));if(t<1)frame=requestAnimationFrame(tick);}
 frame=requestAnimationFrame(tick);return r;
}
