// Presentation preferences only: never mutate Notion or canonical project data.
import {cardPalette,defaultCardColor,presetColor} from "../colors.js";
const key=p=>"nexus-card-color:"+p.id;
function saved(p){try{const old=localStorage.getItem(key(p)),v=presetColor(old);if(v&&v!==old)localStorage.setItem(key(p),v);return v;}catch{return null;}}
function defaultColor(p){return defaultCardColor(p.priority);}
export function applyCardColor(card,p){card.style.setProperty("--card-tint",saved(p)||defaultColor(p));}
let palettePopup=null,paletteAnchor=null;
export function closeColorPalette(restore=false){const a=paletteAnchor;palettePopup?.remove();palettePopup=null;paletteAnchor=null;a?.setAttribute("aria-expanded","false");if(restore&&a?.isConnected)a.focus({preventScroll:true});}
function placePalette(){if(!palettePopup||!paletteAnchor)return;const r=paletteAnchor.getBoundingClientRect(),w=Math.min(184,window.innerWidth-16);palettePopup.style.width=w+"px";palettePopup.style.left=Math.max(8,Math.min(r.right-w,window.innerWidth-w-8))+"px";const height=palettePopup.offsetHeight;palettePopup.style.top=Math.max(8,r.top-height-6>=8?r.top-height-6:Math.min(r.bottom+6,window.innerHeight-height-8))+"px";}
export function colorControl(card,p){
 const wrap=document.createElement("span");wrap.className="color-controls";
 const trigger=document.createElement("button");trigger.type="button";trigger.className="color-picker-trigger";trigger.setAttribute("aria-label","选择 "+p.name+" 的卡片颜色");trigger.setAttribute("aria-haspopup","dialog");trigger.setAttribute("aria-expanded","false");trigger.title="选择卡片颜色（16 色）";
 const sample=document.createElement("span");sample.className="color-preview";sample.setAttribute("aria-hidden","true");trigger.append(sample);
 const apply=v=>{card.style.setProperty("--card-tint",v);sample.style.backgroundColor=v;};
 apply(saved(p)||defaultColor(p));
 trigger.onclick=()=>{
  if(paletteAnchor===trigger){closeColorPalette(true);return;}
  closeHistory();closeColorPalette();paletteAnchor=trigger;trigger.setAttribute("aria-expanded","true");
  const pop=document.createElement("div");pop.className="color-palette";pop.setAttribute("role","dialog");pop.setAttribute("aria-label","16 种卡片颜色");
  const title=document.createElement("div");title.className="palette-title";title.textContent="卡片色调";pop.append(title);
  const grid=document.createElement("div");grid.className="palette-grid";const current=saved(p)||defaultColor(p);
  for(const [name,value] of cardPalette){const b=document.createElement("button");b.type="button";b.className="palette-swatch";b.style.setProperty("--swatch",value);b.title=name;b.setAttribute("aria-label",name);b.setAttribute("aria-pressed",String(value===current));b.textContent=value===current?"✓":"";b.onclick=()=>{try{localStorage.setItem(key(p),value);}catch{}apply(value);closeColorPalette(true);};grid.append(b);}
  pop.append(grid);document.body.append(pop);palettePopup=pop;placePalette();(grid.querySelector('[aria-pressed="true"]')||grid.firstElementChild)?.focus({preventScroll:true});
 };
 const reset=document.createElement("button");reset.type="button";reset.className="color-reset";reset.textContent="↺";reset.title="恢复优先级默认颜色";reset.setAttribute("aria-label","恢复默认颜色");reset.onclick=()=>{closeColorPalette();try{localStorage.removeItem(key(p));}catch{}apply(defaultColor(p));};wrap.append(trigger,reset);return wrap;
}
document.addEventListener("click",e=>{if(palettePopup&&!palettePopup.contains(e.target)&&!paletteAnchor.contains(e.target))closeColorPalette();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&palettePopup){e.preventDefault();closeColorPalette(true);}});
document.addEventListener("scroll",e=>{if(palettePopup&&!palettePopup.contains(e.target))closeColorPalette();},true);
window.addEventListener("resize",closeColorPalette);
let popup=null,anchor=null;
export function closeHistory(){if(anchor)anchor.setAttribute("aria-expanded","false");popup?.remove();popup=null;anchor=null;}
function position(){if(!popup||!anchor)return;const r=anchor.getBoundingClientRect();const width=Math.min(310,window.innerWidth-20);const left=Math.min(Math.max(10,r.right-width),window.innerWidth-width-10);const above=r.top-12;const below=window.innerHeight-r.bottom-12;const upward=above>=Math.min(150,below)||above>=below;popup.style.width=width+"px";popup.style.left=left+"px";popup.style.maxHeight=Math.max(48,Math.min(340,upward?above:below))+"px";popup.style.top=upward?Math.max(8,r.top-popup.offsetHeight-6)+"px":(r.bottom+6)+"px";}
export function openHistory(btn,graph){closeColorPalette();if(anchor===btn){closeHistory();return;}closeHistory();anchor=btn;popup=document.createElement("div");popup.className="history-popover";popup.setAttribute("role","region");popup.setAttribute("aria-label","里程碑历史");popup.append(graph.cloneNode(true));document.body.append(popup);btn.setAttribute("aria-expanded","true");position();popup.addEventListener("toggle",position,true);}
document.addEventListener("click",e=>{if(popup&&!popup.contains(e.target)&&!anchor.contains(e.target))closeHistory();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&popup){const b=anchor;closeHistory();b?.focus();}});
document.addEventListener("scroll",e=>{if(popup&&!popup.contains(e.target))closeHistory();},true);
window.addEventListener("resize",closeHistory);
