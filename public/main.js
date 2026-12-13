import {recordJourney,todayJourney} from "./journey.js";
import {completedDrawer} from "./ui/drawers.js";
import {mountRewards,observeRewards} from "./rewards/ui.js";
import {orderedProjects,moveVisible,readOrder,writeOrder} from "./order.js";
import {createRefreshFeedback,bindRefresh} from "./ui/refresh.js";
import {HttpProvider} from "./data/provider.js";
import {visibleProjects} from "./domain.js";
import {render} from "./ui/dashboard.js";
import {mountFeedback} from "./ui/feedback.js";
mountRewards();
mountFeedback();
const feedback=createRefreshFeedback(document.getElementById("refresh"),document.getElementById("refresh-notice"));let preferenceOrder=[],orderSource=null;
const provider=new HttpProvider();let snapshot,selected=null,filters={query:"",status:"all",lifecycle:"all",priority:"all"},loading=false;
function preference(id,allowed){const e=document.getElementById(id);let v;try{v=localStorage.getItem("nexus-"+id);}catch{}if(allowed.includes(v)){e.value=v;document.documentElement.dataset[id]=v;}e.addEventListener("change",()=>{document.documentElement.dataset[id]=e.value;try{localStorage.setItem("nexus-"+id,e.value);}catch{}});}
preference("theme",["cyber","woodland"]);preference("layout",["grid","list"]);
let lastRoute=null;
function draw({preserve=true}={}){
 if(!snapshot)return;
 const scroll=preserve?Object.fromEntries(["project-pane","mission-pane","daily-pane"].map(k=>[k,document.querySelector("."+k)?.scrollTop||0])):{};
 const openSummaries=preserve?new Set([...document.querySelectorAll("[data-summary-id][open]")].map(x=>x.dataset.summaryId)):new Set();
 const ordered=orderedProjects(snapshot.projects,preferenceOrder);const shown=visibleProjects(ordered,filters);if(!shown.some(p=>p.id===selected))selected=shown[0]?.id??null;
 const route=location.hash||"#/",journey=todayJourney(snapshot),animateReview=route==="#/review"&&lastRoute!==route;lastRoute=route;
 render({snapshot:{...snapshot,projects:ordered},journey,animateReview,selected,filters,route,onMove:(source,target)=>{preferenceOrder=moveVisible(ordered.map(p=>p.id),shown.map(p=>p.id),source,target);const saved=writeOrder(snapshot.source,preferenceOrder);draw();const moved=[...document.querySelectorAll("[data-project-id]")].find(x=>x.dataset.projectId===source);moved?.querySelector(".drag-handle")?.focus({preventScroll:true});document.getElementById("order-notice").textContent=saved?"项目顺序已保存":"项目顺序已调整，但浏览器存储不可用";},onSelect:id=>{selected=id;draw();document.querySelector(".mission-pane")?.scrollTo(0,0);},onFilter:next=>{filters=next;draw();document.querySelector(".project-pane")?.scrollTo(0,0);}});
 document.getElementById("completed-host").replaceChildren(completedDrawer(journey));document.getElementById("completed-host").dataset.day=journey.day;
 for(const x of document.querySelectorAll("[data-summary-id]"))if(openSummaries.has(x.dataset.summaryId))x.open=true;
 for(const [k,v] of Object.entries(scroll)){const n=document.querySelector("."+k);if(n)n.scrollTop=v;}
}
async function load(manual=false,full=false){
 if(loading||(!manual&&document.getElementById("refresh").matches(":active")))return;loading=true;feedback.start(full);const started=performance.now();let result="error";
 try{
 const next=await provider.getSnapshot({force:manual,full});const comparable=x=>x&&JSON.stringify([x.source,x.projects,x.dailyPlan,x.warnings]);const changed=comparable(next)!==comparable(snapshot);const previous=snapshot;
 if(orderSource!==next.source){orderSource=next.source;preferenceOrder=readOrder(next.source);}
 snapshot=next;
 recordJourney(previous,next);
 document.getElementById("source").textContent=snapshot.source==="demo"?"DEMO MODE · 虚构示例数据":"NOTION LIVE · 读取于 "+new Date(snapshot.updatedAt).toLocaleString()+(snapshot.warnings?.length?" · "+snapshot.warnings.join("；"):"");
 if(changed||!document.getElementById("app").children.length||document.getElementById("completed-host").dataset.day!==todayJourney(next).day){draw();document.getElementById("completed-host").dataset.day=todayJourney(next).day;}
 observeRewards(previous,next);
 result=next.warnings?.length||next.dailyPlan?.warning?"partial":"success";
 }catch(e){document.getElementById("source").textContent="读取失败："+e.message+"；若有旧数据则保留展示。";}finally{
 // A short minimum visibility for manual clicks, without reporting success before the request resolves.
 if(manual){const remaining=360-(performance.now()-started);if(remaining>0)await new Promise(resolve=>setTimeout(resolve,remaining));}
 loading=false;feedback.finish({manual,result});
 }
}
window.addEventListener("hashchange",()=>{draw({preserve:false});window.scrollTo(0,0);});
bindRefresh(document.getElementById("refresh"),full=>load(true,full));
setInterval(()=>{if(snapshot?.source!=="demo"&&document.visibilityState==="visible")load();},60000);
document.addEventListener("visibilitychange",()=>{if(snapshot?.source!=="demo"&&document.visibilityState==="visible")load();});
load();
