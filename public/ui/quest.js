import {questState,questNumber,questPath,questReward,safeLink,trackerSteps} from "../quest.js";
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
function link(label,href){const a=el("a","quest-link",label);a.href=href;return a;}
function appendRuns(n,runs){for(const r of runs||[]){let x=document.createTextNode(r.text??"");for(const [flag,tag] of [["code","code"],["bold","strong"],["italic","em"],["underline","u"],["strike","s"]])if(r[flag]){const wrap=el(tag);wrap.append(x);x=wrap;}const href=safeLink(r.href);if(href){const a=link("",href);a.target="_blank";a.rel="noopener noreferrer";a.append(x);x=a;}n.append(x);}}
export function renderBlocks(blocks){
 const root=el("div","quest-rich");let list=null,listType=null;
 for(const b of blocks||[]){const type=b.type,isList=["bulleted_list_item","numbered_list_item"].includes(type);
  if(isList){const wanted=type==="bulleted_list_item"?"ul":"ol";if(!list||listType!==wanted){list=el(wanted);listType=wanted;root.append(list);}const item=el("li");appendRuns(item,b.runs);if(b.children?.length)item.append(renderBlocks(b.children));list.append(item);continue;}
  list=null;listType=null;
  if(type==="divider"){root.append(el("hr"));continue;}
  if(type==="table"){const t=el("table");for(const row of b.children||[]){if(row.type!=="table_row")continue;const tr=el("tr");for(const cell of row.cells||[]){const td=el("td");appendRuns(td,cell);tr.append(td);}t.append(tr);}root.append(t);continue;}
  const tag=type.startsWith("heading_")?"h4":type==="quote"?"blockquote":type==="code"?"pre":"p";const n=el(tag,type==="to_do"?"quest-todo":"");
  if(type==="to_do"){const s=el("span",b.checked?"quest-todo-checked":"quest-todo-box",b.checked?"✓":"□");s.setAttribute("aria-label",b.checked?"Notion 已勾选":"Notion 未勾选");n.append(s,document.createTextNode(" "));}
  appendRuns(n,b.runs);root.append(n);if(b.children?.length)root.append(renderBlocks(b.children));
 }
 return root;
}
export function questBadge(p,m){const s=questState(p,m),n=el("span","quest-state "+s.kind);const icon=el("span","quest-symbol",s.icon);icon.setAttribute("aria-hidden","true");n.append(icon,el("span","quest-state-label",s.label));return n;}
function section(title,blocks,fallback){const n=el("section","quest-section");n.append(el("h4","quest-section-title",title));if(blocks?.length)n.append(renderBlocks(blocks));else if(Array.isArray(fallback)&&fallback.length){const ul=el("ol","quest-steps");for(const s of fallback)ul.append(el("li","",s));n.append(ul);}else n.append(el("p",fallback?"":"muted",fallback||"未记录"));return n;}
export function questItem(p,c,m){const n=el("div","quest-list-item");n.append(questBadge(p,m),link([questNumber(m),m.title].filter(Boolean).join(" · "),questPath(p,c,m)));return n;}
const expandedKey="nexus-expanded-objectives";
let expandedTask=null;
try{expandedTask=sessionStorage.getItem(expandedKey);}catch{}
function rememberExpanded(path){
 if(path===expandedTask)return;
 expandedTask=path;
 try{
  if(path)sessionStorage.setItem(expandedKey,path);
  else sessionStorage.removeItem(expandedKey);
 }catch{} // In-memory state still survives dashboard refreshes.
}
function appendObjectives(n,p,c,m,action){
 const {preview,remaining}=trackerSteps(m,action);
 if(!preview.length){rememberExpanded(null);return;}
 const list=el("ul","quest-steps");
 for(const step of preview)list.append(el("li","",step));
 n.append(el("small","muted","行动步骤 · Objectives"),list);
 if(!remaining.length){rememberExpanded(null);return;}

 const path=questPath(p,c,m);
 const toggle=el("button","quest-steps-toggle");
 const extra=remaining.map(step=>el("li","",step));
 list.append(...extra);
 list.id="tracker-steps";
 toggle.type="button";
 toggle.setAttribute("aria-controls",list.id);
 function setExpanded(open){
  for(const item of extra)item.hidden=!open;
  toggle.setAttribute("aria-expanded",String(open));
  toggle.textContent=open?"收起剩余行动步骤":"另有 "+remaining.length+" 项行动步骤";
  rememberExpanded(open?path:null);
 }
 setExpanded(expandedTask===path);
 toggle.addEventListener("click",()=>{
  const open=toggle.getAttribute("aria-expanded")==="true";
  setExpanded(!open);
  if(open)toggle.scrollIntoView({block:"nearest"});
 });
 n.append(toggle);
}
export function questTracker(p,c,m){
 const n=el("section","quest-tracker");
 if(m)n.append(questItem(p,c,m));else n.append(el("p","muted",p.actionStatus==="external"?"等待外部条件；当前任务尚未指定":"尚未指定当前任务"));
 const action=String(p.nextAction||m?.next||"待确认").trim();n.append(el("small","muted","Next Action"),el("p","action",action));
 appendObjectives(n,p,c,m,action);
 const useful=v=>v&&!/^(无|暂无|无等待|无卡点|未设定|不适用|暂无已确认的外部等待事项)[。.]?$/.test(String(v).trim());
 for(const [label,value] of [["Waiting For",p.waitingFor],["卡点",p.blocker]])if(useful(value))n.append(el("small","muted",label),el("p","quest-objective-preview",value));
 if(m){const r=questReward(p,c,m);if(r)n.append(el("p","gain","完成后 +"+r.gain+" pp · "+r.to+"%"));n.append(link("查看完整任务说明",questPath(p,c,m)));}
 return n;
}
export function questDetail(p,c,m){
 const n=el("article","panel quest-detail");n.append(link("返回项目总览","#/"),link("返回项目详情","#/project/"+encodeURIComponent(p.id)));
 const header=el("header","quest-header");header.append(el("small","muted",p.name+" / "+c.title),el("h1","page-title",[questNumber(m),m.title].filter(Boolean).join(" · ")),questBadge(p,m));n.append(header);
 const s=m.sections||{};
 n.append(section("任务目标 · Quest",s.objective,m.objective),section("行动步骤 · Objectives",s.steps,m.steps),section("前置依赖 · Requirements",s.dependency,m.dependency),section("验收标准 · Completion Criteria",s.acceptance,m.acceptance),section("任务记录 · Quest History",s.evidence,m.evidence));
 if(m.next)n.append(section("下一步",null,m.next));
 const r=questReward(p,c,m);
 if(r){const box=el("section","quest-section quest-reward");box.append(el("h4","quest-section-title","完成后的预期进度"),el("strong","quest-gain","+"+r.gain+" pp"),el("p","",r.from+"% → "+r.to+"% · 当前章节"));const track=el("div","quest-progress");const base=el("span","quest-progress-base"),gain=el("span","quest-progress-gain");base.style.width=r.from+"%";gain.style.width=(r.to-r.from)+"%";track.append(base,gain);box.append(track,el("p","muted",r.chapterComplete?"完成后本章全部已定义任务将完成":r.next?"下一项已定义任务："+r.next:"下一项任务尚未确认"));n.append(box);}
 if(m.bodyBlocks?.length||m.body){const d=el("details","quest-original");d.append(el("summary","","原始任务说明"),m.bodyBlocks?.length?renderBlocks(m.bodyBlocks):el("p","raw-content",m.body));n.append(d);}
 const href=safeLink(m.url);if(href){const a=link("查看 Notion 任务原页",href);a.target="_blank";a.rel="noopener noreferrer";n.append(a);}
 return n;
}
