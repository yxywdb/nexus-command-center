import {completionList} from "./journey.js";
import {summarizeJourney} from "../journey.js";
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
let planOpen=false,completedOpen=false;
export function planDrawer(content){
 const root=el("aside","plan-drawer");const button=el("button","plan-tab","今日计划");button.type="button";button.setAttribute("aria-controls","plan-drawer-panel");const panel=el("div","drawer-panel plan-drawer-panel");panel.id="plan-drawer-panel";panel.append(content);
 function update(){root.classList.toggle("open",planOpen);button.setAttribute("aria-expanded",String(planOpen));panel.inert=!planOpen;panel.setAttribute("aria-hidden",String(!planOpen));}
 button.onclick=()=>{planOpen=!planOpen;update();};root.addEventListener("keydown",e=>{if(e.key==="Escape"&&planOpen){planOpen=false;update();button.focus();}});root.append(panel,button);update();return root;
}
export function completedDrawer(j){
 const root=el("aside","completed-drawer");const button=el("button","completed-tab","今日完成 · "+summarizeJourney(j.events).tasks.length);button.type="button";button.setAttribute("aria-controls","completed-drawer-panel");const panel=el("div","drawer-panel completed-drawer-panel");panel.id="completed-drawer-panel";panel.append(el("h3","","今日完成的任务"),completionList(j));
 function update(){root.classList.toggle("open",completedOpen);button.setAttribute("aria-expanded",String(completedOpen));panel.inert=!completedOpen;panel.setAttribute("aria-hidden",String(!completedOpen));}
 button.onclick=()=>{completedOpen=!completedOpen;update();};root.addEventListener("keydown",e=>{if(e.key==="Escape"&&completedOpen){completedOpen=false;update();button.focus();}});root.append(panel,button);update();return root;
}
