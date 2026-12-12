import {DemoProvider} from "./data/provider.js";
import {visibleProjects} from "./domain.js";
import {render} from "./ui/dashboard.js";
const provider=new DemoProvider();let snapshot,selected=null,filters={query:"",status:"all",lifecycle:"all",priority:"all"},loading=false;
function preference(id,allowed){const e=document.getElementById(id);let v;try{v=localStorage.getItem("nexus-"+id);}catch{}if(allowed.includes(v)){e.value=v;document.documentElement.dataset[id]=v;}e.addEventListener("change",()=>{document.documentElement.dataset[id]=e.value;try{localStorage.setItem("nexus-"+id,e.value);}catch{}});}
preference("theme",["cyber","woodland"]);preference("layout",["grid","list"]);
function draw({preserve=true}={}){
 if(!snapshot)return;
 const scroll=preserve?Object.fromEntries(["project-pane","mission-pane","daily-pane"].map(k=>[k,document.querySelector("."+k)?.scrollTop||0])):{};
 const openHistory=preserve?new Set([...document.querySelectorAll(".history")].filter(x=>x.querySelector("button")?.getAttribute("aria-expanded")==="true").map(x=>x.dataset.historyId)):new Set();
 const openSummaries=preserve?new Set([...document.querySelectorAll("[data-summary-id][open]")].map(x=>x.dataset.summaryId)):new Set();
 const shown=visibleProjects(snapshot.projects,filters);if(!shown.some(p=>p.id===selected))selected=shown[0]?.id??null;
 render({snapshot,selected,filters,route:location.hash||"#/",onSelect:id=>{selected=id;draw();document.querySelector(".mission-pane")?.scrollTo(0,0);},onFilter:next=>{filters=next;draw();document.querySelector(".project-pane")?.scrollTo(0,0);}});
 for(const x of document.querySelectorAll(".history"))if(openHistory.has(x.dataset.historyId))x.querySelector("button").click();
 for(const x of document.querySelectorAll("[data-summary-id]"))if(openSummaries.has(x.dataset.summaryId))x.open=true;
 for(const [k,v] of Object.entries(scroll)){const n=document.querySelector("."+k);if(n)n.scrollTop=v;}
}
async function load(){
 if(loading)return;loading=true;
 try{const next=await provider.getSnapshot();const changed=JSON.stringify(next)!==JSON.stringify(snapshot);snapshot=next;
 document.getElementById("source").textContent=snapshot.source==="demo"?"DEMO MODE · 12 个虚构项目 · Notion 尚未接入":"已读取数据 · "+snapshot.updatedAt;
 if(changed||!document.getElementById("app").children.length)draw();
 }catch(e){document.getElementById("source").textContent="读取失败："+e.message+"；若有旧数据则保留展示。";}finally{loading=false;}
}
window.addEventListener("hashchange",()=>{draw({preserve:false});window.scrollTo(0,0);});document.getElementById("refresh").addEventListener("click",load);
// Polling is ready for a future live provider; never imply demo data is live.
setInterval(()=>{if(snapshot&&snapshot.source!=="demo"&&document.visibilityState==="visible")load();},60000);
document.addEventListener("visibilitychange",()=>{if(snapshot&&snapshot.source!=="demo"&&document.visibilityState==="visible")load();});
load();
