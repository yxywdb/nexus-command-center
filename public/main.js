import {DemoProvider} from "./data/provider.js";
import {render} from "./ui/dashboard.js";
const provider=new DemoProvider();let snapshot,selected=null,filters={query:"",status:"all"};
function preference(id,allowed){const e=document.getElementById(id);let v;try{v=localStorage.getItem("nexus-"+id);}catch{}if(allowed.includes(v)){e.value=v;document.documentElement.dataset[id]=v;}e.addEventListener("change",()=>{document.documentElement.dataset[id]=e.value;try{localStorage.setItem("nexus-"+id,e.value);}catch{}});}
preference("theme",["cyber","woodland"]);preference("layout",["grid","list"]);
function draw(){if(!snapshot)return;render({snapshot,selected,filters,route:location.hash||"#/",onSelect:id=>{selected=id;draw();},onFilter:next=>{filters=next;draw();}});}
async function load(){try{snapshot=await provider.getSnapshot();selected=snapshot.projects.some(p=>p.id===selected)?selected:snapshot.projects[0]?.id;document.getElementById("source").textContent=snapshot.source==="demo"?"DEMO MODE · 仅虚构示例数据 · Notion 尚未接入":"已读取数据 · "+snapshot.updatedAt;draw();}catch(e){document.getElementById("source").textContent="读取失败："+e.message;}}
window.addEventListener("hashchange",()=>{draw();window.scrollTo(0,0);});document.getElementById("refresh").addEventListener("click",load);load();
