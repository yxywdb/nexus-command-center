// Presentation preferences only: never mutate Notion or canonical project data.
const palettes={high:"#b59a83",medium:"#8f9fac",low:"#97a994",neutral:"#9296a0"};
const key=p=>"nexus-card-color:"+p.id;
const valid=x=>typeof x==="string"&&/^#[0-9a-f]{6}$/i.test(x);
function saved(p){try{const v=localStorage.getItem(key(p));return valid(v)?v:null;}catch{return null;}}
function defaultColor(p){return palettes[p.priority==="高"?"high":p.priority==="中"?"medium":p.priority==="低"?"low":"neutral"];}
export function applyCardColor(card,p){card.style.setProperty("--card-tint",saved(p)||defaultColor(p));}
export function colorControl(card,p){const wrap=document.createElement("span");wrap.className="color-controls";const input=document.createElement("input");input.type="color";input.value=saved(p)||defaultColor(p);input.title="自定义卡片色调";input.setAttribute("aria-label","自定义 "+p.name+" 卡片颜色");input.addEventListener("input",()=>{if(valid(input.value)){card.style.setProperty("--card-tint",input.value);try{localStorage.setItem(key(p),input.value);}catch{}}});const reset=document.createElement("button");reset.type="button";reset.className="color-reset";reset.textContent="↺";reset.title="恢复优先级默认颜色";reset.setAttribute("aria-label","恢复默认颜色");reset.onclick=()=>{try{localStorage.removeItem(key(p));}catch{}input.value=defaultColor(p);card.style.setProperty("--card-tint",input.value);};wrap.append(input,reset);return wrap;}
let popup=null,anchor=null;
export function closeHistory(){if(anchor)anchor.setAttribute("aria-expanded","false");popup?.remove();popup=null;anchor=null;}
function position(){if(!popup||!anchor)return;const r=anchor.getBoundingClientRect();const width=Math.min(310,window.innerWidth-20);const left=Math.min(Math.max(10,r.right-width),window.innerWidth-width-10);const above=r.top-12;const below=window.innerHeight-r.bottom-12;const upward=above>=Math.min(150,below)||above>=below;popup.style.width=width+"px";popup.style.left=left+"px";popup.style.maxHeight=Math.max(48,Math.min(340,upward?above:below))+"px";popup.style.top=upward?Math.max(8,r.top-popup.offsetHeight-6)+"px":(r.bottom+6)+"px";}
export function openHistory(btn,graph){if(anchor===btn){closeHistory();return;}closeHistory();anchor=btn;popup=document.createElement("div");popup.className="history-popover";popup.setAttribute("role","region");popup.setAttribute("aria-label","里程碑历史");popup.append(graph.cloneNode(true));document.body.append(popup);btn.setAttribute("aria-expanded","true");position();popup.addEventListener("toggle",position,true);}
document.addEventListener("click",e=>{if(popup&&!popup.contains(e.target)&&!anchor.contains(e.target))closeHistory();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&popup){const b=anchor;closeHistory();b?.focus();}});
document.addEventListener("scroll",e=>{if(popup&&!popup.contains(e.target))closeHistory();},true);
window.addEventListener("resize",closeHistory);
