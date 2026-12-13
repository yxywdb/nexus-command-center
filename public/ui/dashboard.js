import {planDrawer} from "./drawers.js";
import {reviewPage} from "./journey.js";
import {questBadge,questItem,questTracker,questDetail} from "./quest.js";
import {findQuest,questPath} from "../quest.js";
import {attachReorder,cancelDrag} from "./reorder.js";
import {openHistory,closeHistory,closeColorPalette,applyCardColor,colorControl} from "./preferences.js";
import {activeChapter,chapterProgress,actionLabels,milestoneLabels,visibleProjects} from "../domain.js";
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
function link(label,href,cls="link"){const a=el("a",cls,label);a.href=href;return a;}
function external(url,label="打开 Notion 原页面"){if(!url)return el("span","muted","Notion 链接：示例模式不可用");try{const u=new URL(url);if(u.protocol!=="https:"||!["notion.so","www.notion.so","app.notion.com"].includes(u.hostname))return el("span","muted","Notion 链接未验证");const a=link(label,u.href);a.target="_blank";a.rel="noopener noreferrer";return a;}catch{return el("span","muted","Notion 链接无效");}}
const path=id=>"#/project/"+encodeURIComponent(id);
function section(title,...children){const s=el("section","section");s.append(el("h2","section-title",title),...children);return s;}
function row(label,value){const n=el("div","field");n.append(el("dt","",label),el("dd","",value==null||value===""?"未记录":String(value)));return n;}
function fields(entries){const d=el("dl","fields");d.append(...entries.map(x=>row(...x)));return d;}
function tag(p){return el("span","tag "+p.actionStatus,actionLabels[p.actionStatus]??"待确认");}
function bar(pr){const b=el("div","track");b.setAttribute("role","progressbar");b.setAttribute("aria-valuenow",pr.current);b.setAttribute("aria-valuemin","0");b.setAttribute("aria-valuemax","100");const f=el("div","fill");f.style.width=pr.current+"%";b.append(f);return b;}
function progress(p){const c=activeChapter(p),pr=chapterProgress(c),n=el("div","progress");n.append(el("small","muted","当前章节 · "+(c?.title??"尚未定义")));if(!pr){n.append(el("strong","percent","未定义"));return n;}const r=el("div","progress-head");r.append(el("strong","percent",pr.current+"%"),el("small","muted",pr.done+" / "+pr.total+" milestones"));n.append(r,bar(pr));if(c.milestones.some(m=>m.status==="current"))n.append(el("div","gain","完成当前里程碑 +"+pr.gain+" pp · 达到 "+pr.after+"%"));return n;}
function more(title,...children){const d=el("details","disclosure");d.append(el("summary","",title),...children);return d;}
function filterTag(label,dimension,value,filters,onFilter,cls=""){const b=el("button","tag filter-tag "+cls,label);b.type="button";const active=filters[dimension]===value;b.setAttribute("aria-pressed",String(active));b.title="点击筛选，再次点击取消";b.onclick=()=>onFilter({...filters,[dimension]:active?"all":value});return b;}
function milestoneHistory(p){
 const c=activeChapter(p),pr=chapterProgress(c);
 if(!pr)return el("span","muted","里程碑未定义");
 const wrap=el("div","history");wrap.dataset.historyId=p.id;
 const graph=el("div","history-graph");
 const btn=el("button","history-toggle",pr.done+" / "+pr.total+" milestones ▴");btn.type="button";btn.setAttribute("aria-expanded","false");btn.setAttribute("aria-label","展开或收起已完成里程碑历史");
 const past=c.milestones.filter(m=>m.status==="done"),current=c.milestones.find(m=>m.status==="current");
 const nodes=[...past,...(current?[current]:[])];
 if(!nodes.length)graph.append(el("small","muted",c.reportedCounts?"仅有章节计数，尚未读取里程碑详情":"暂无已完成或当前里程碑"));
 for(const m of nodes){const item=el("details","history-node "+m.status);const label=el("summary","history-label",m.title);label.title=milestoneLabels[m.status];item.append(label,el("small","muted",m.status==="done"?"已完成 · "+(m.evidence||"暂无记录"):"当前任务 · "+(m.next||m.objective||"待确认")));graph.append(item);}
 if(!current)graph.append(el("small","muted",pr.done===pr.total?"本章全部完成":"当前任务尚未指定"));
 btn.onclick=()=>openHistory(btn,graph);
 wrap.append(btn);return wrap;
}
function projectCard(p,selected,onSelect,filters,onFilter){
 const a=el("article","project compact-project"+(p.id===selected?" selected":""));a.dataset.projectId=p.id;applyCardColor(a,p);
 a.tabIndex=0;a.setAttribute("aria-label","选择追踪项目："+p.name);a.setAttribute("aria-current",p.id===selected?"true":"false");
 const select=()=>{if(p.id!==selected)onSelect(p.id);};
 a.onclick=e=>{if(!e.target.closest("button,a,summary,details,input,select,textarea,label"))select();};
 a.onkeydown=e=>{if(e.target===a&&(e.key==="Enter"||e.key===" ")){e.preventDefault();select();}};
 const h=el("div","card-head");h.append(filterTag(p.status||"待确认","lifecycle",p.status||"待确认",filters,onFilter,"lifecycle"),filterTag((p.priority||"未设定")+"优先级","priority",p.priority||"未设定",filters,onFilter,"priority-"+(p.priority==="高"?"high":p.priority==="中"?"medium":"low")),filterTag(actionLabels[p.actionStatus]??"待确认","status",p.actionStatus,filters,onFilter,p.actionStatus));
 const title=el("button","project-title",p.name);title.type="button";title.onclick=select;title.title=p.name;
 const c=activeChapter(p),pr=chapterProgress(c),prog=el("div","compact-progress");
 const r=el("div","progress-head");r.append(el("strong","percent",pr?pr.current+"%":"未定义"),milestoneHistory(p));prog.append(r);if(pr)prog.append(bar(pr));
 if(c?.title)title.append(el("span","project-chapter"," · "+c.title));
 const current=c?.milestones.find(m=>m.status==="current");
 const task=current?.title||p.currentMilestone||"未指定当前任务";
 const action=p.nextAction||current?.next||"待确认";
 const next=el("button","action card-task");
 next.type="button";
 function showAction(show){
  next.replaceChildren(el("span","card-task-label",show?"Next Action":"当前任务"),document.createTextNode(show?action:task));
  next.title=show?"点击查看当前任务":"点击查看 Next Action";
  next.setAttribute("aria-pressed",String(show));
 }
 showAction(false);
 next.onclick=()=>showAction(next.getAttribute("aria-pressed")!=="true");
 const heading=el("div","project-heading");const grip=el("button","drag-handle","⠿");grip.type="button";grip.title="拖动调整顺序；也可使用方向键";grip.setAttribute("aria-label","调整 "+p.name+" 的顺序（拖动或方向键）");heading.append(grip,title);const top=el("div","project-card-top");top.append(heading,h);a.append(top,prog,next);
 const links=el("div","card-links");if(pr&&c.milestones.some(m=>m.status==="current"))links.append(el("small","gain","+"+pr.gain+" pp → "+pr.after+"%"));links.append(link("详情",path(p.id)),colorControl(a,p));if(p.url)links.append(external(p.url,"Notion"));
 const disclosure=more("更多",fields([["当前章节",c?.title],["Waiting For",p.waitingFor],["当前卡点",p.blocker],["已完成事项",p.completed],["最近同步",p.syncedAt]]));disclosure.dataset.summaryId=p.id;a.append(links,disclosure);return a;
}
function milestoneCard(p,c,m){return questItem(p,c,m);}
function chapterMap(p,all=false){const n=el("div","chapter-map");for(const c of p.chapters??[]){const d=el("details","chapter "+c.status);d.open=c.id===p.currentChapterId;const label=c.status==="locked"?"待解锁":c.status==="done"?"已完成":c.id===p.currentChapterId?"当前章节":"已规划";const pr=chapterProgress(c);d.append(el("summary","",label+" · "+c.title+(pr?" · "+pr.current+"%":"")));if(c.status==="locked")d.append(el("p","muted","未来范围未定义，不计入当前进度。"));else if(c.milestones.length)d.append(...c.milestones.map(m=>milestoneCard(p,c,m)));else d.append(el("p","muted","暂无里程碑"));n.append(d);}if(!p.chapters?.length)n.append(el("p","muted","暂无已定义章节"));return n;}
function mission(p){const n=el("div","panel mission");if(!p){n.append(el("p","muted","选择项目查看任务"));return n;}if(p.warnings?.length)n.append(el("p","warning-text",p.warnings.join("；")));n.append(el("h3","",p.name),tag(p),progress(p),questTracker(p,activeChapter(p),activeChapter(p)?.milestones.find(m=>m.status==="current")),chapterMap(p),link("进入完整项目页",path(p.id)),external(p.url));return n;}
function projectDetail(p){const n=el("div","detail-page");n.append(link("返回项目总览","#/"),el("h1","page-title",p.name),tag(p),progress(p));const info=el("div","panel");info.append(fields([["项目名称",p.name],["项目状态",p.status],["推进状态",actionLabels[p.actionStatus]],["当前章节",activeChapter(p)?.title],["当前关卡",p.currentMilestone??activeChapter(p)?.milestones.find(m=>m.status==="current")?.title],["章节已完成",chapterProgress(activeChapter(p))?.done],["章节里程碑总数",chapterProgress(activeChapter(p))?.total],["预估全局进度",p.overallProgress==null?"未定义":p.overallProgress+"%"],["进度依据",p.basis],["已完成事项",p.completed],["当前卡点",p.blocker],["Waiting For",p.waitingFor],["Next Action",p.nextAction],["优先级",p.priority],["日期",p.date],["所有者",p.owner],["最近同步",p.syncedAt],["信息来源",p.source],["地点",p.location],["项目 ID",p.id]]),external(p.url));if(p.body)info.append(more("Notion 页面正文",el("p","raw-content",p.body)));if(p.warnings?.length)info.append(el("p","warning-text",p.warnings.join("；")));n.append(section("01 / 全部项目信息",info),section("02 / 章节与里程碑",chapterMap(p,true)));return n;}
function daily(plan,full=false){const n=el("div","panel daily");n.append(el("div","card-head",plan.title),el("p","action",plan.focus));for(const t of plan.entries){const r=el("div","time-row");const stamp=el("div","time",t.start+" – "+t.end);const content=el("div","");content.append(t.projectId?link(t.project,path(t.projectId)):el("strong","",t.project),el("p","",t.task),el("small","muted","预期产出："+t.outcome));r.append(stamp,content,el("small","muted",t.priority?t.priority+"优先级":""));n.append(r);}if(!plan.entries.length)n.append(el("p","muted","暂无可解析的今日时间块"));if(plan.warning)n.append(el("p","warning-text",plan.warning));if(full&&plan.body)n.append(more("Notion 日程正文",el("p","raw-content",plan.body)));if(full)n.append(fields([["计划日期",plan.date],["今日重点",plan.focus],["安排依据",plan.basis],["最后更新",plan.updatedAt]]),external(plan.url));else n.append(link("查看完整每日计划","#/plan"));return n;}
function filterBar(filters,onFilter,projects){
 const f=el("form","filters");const input=el("input");input.type="search";input.placeholder="搜索项目 / 任务";input.setAttribute("aria-label","搜索项目");input.value=filters.query;
 const sel=el("select");sel.setAttribute("aria-label","筛选推进状态");for(const [v,l] of [["all","全部推进状态"],...Object.entries(actionLabels)]){const o=el("option","",l);o.value=v;sel.append(o);}sel.value=filters.status;
 const b=el("button","","搜索");b.type="submit";f.append(input,sel,b);f.onsubmit=e=>{e.preventDefault();onFilter({...filters,query:input.value,status:sel.value});};sel.onchange=()=>onFilter({...filters,query:input.value,status:sel.value});
 const wrap=el("div","filter-wrap");wrap.append(f);const tags=el("div","filter-chips");
 for(const v of [...new Set(projects.map(p=>p.status||"待确认"))])tags.append(filterTag(v,"lifecycle",v,filters,onFilter,"lifecycle"));
 for(const v of [...new Set(projects.map(p=>p.priority||"未设定"))])tags.append(filterTag(v+"优先级","priority",v,filters,onFilter,"priority-"+(v==="高"?"high":v==="中"?"medium":"low")));
 const clear=el("button","clear-filter","清除筛选");clear.type="button";clear.onclick=()=>onFilter({query:"",status:"all",lifecycle:"all",priority:"all"});tags.append(clear);wrap.append(tags);return wrap;
}
export function render({snapshot:s,journey,animateReview,selected,filters,route,onSelect,onFilter,onMove}){cancelDrag();closeHistory();closeColorPalette();const app=document.getElementById("app");if(route==="#/review"){app.replaceChildren(reviewPage(journey,{animate:animateReview}));return;}if(route.startsWith("#/quest/")){const q=findQuest(s.projects,route);app.replaceChildren(q?questDetail(q.p,q.c,q.m):section("找不到任务",link("返回总览","#/")));return;}const id=route.startsWith("#/project/")?route.slice(10):null;let decoded;try{decoded=id?decodeURIComponent(id):null;}catch{}if(id){const p=s.projects.find(x=>x.id===decoded);app.replaceChildren(p?projectDetail(p):section("找不到项目",link("返回总览","#/")));return;}if(route==="#/plan"){app.replaceChildren(section("每日工作计划",daily(s.dailyPlan,true)));return;}
const stats=el("div","stats");for(const [k,v] of [["全部项目",s.projects.length],["可由我推进",s.projects.filter(p=>["self","parallel"].includes(p.actionStatus)).length],["正在等待外部",s.projects.filter(p=>["external","parallel"].includes(p.actionStatus)).length]]){const x=el("div","stat");x.append(el("small","muted",k),el("strong","",v));stats.append(x);}
const list=el("div","projects");const shown=visibleProjects(s.projects,filters);const tracked=shown.find(p=>p.id===selected)??shown[0];list.append(...shown.map(p=>projectCard(p,tracked?.id,onSelect,filters,onFilter)));if(!shown.length)list.append(el("p","muted","没有匹配项目"));if(onMove)attachReorder(list,onMove);
const work=el("div","workspace");const left=section("01 / 项目总览 · "+shown.length+" / "+s.projects.length,stats,filterBar(filters,onFilter,s.projects),list);left.classList.add("project-pane");const center=section("02 / 当前任务追踪",mission(tracked));center.classList.add("mission-pane");const right=section("03 / 今日计划",daily(s.dailyPlan));right.classList.add("daily-pane");work.append(left,center,right);app.replaceChildren(work,planDrawer(daily(s.dailyPlan)));}
