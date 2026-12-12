import {pickPhrase} from "./phrases.js";
import {detectRewards,catchUpRewards,groupRewards,previewEvent} from "./engine.js";
const store={read(k,d){try{return JSON.parse(localStorage.getItem("nexus-reward-"+k))??d;}catch{return d;}},write(k,v){try{localStorage.setItem("nexus-reward-"+k,JSON.stringify(v));}catch{}}};
let settings={enabled:true,sound:false,language:"mixed",motion:true,...store.read("settings",{})};
let seen=new Set([...store.read("seen",[]),...store.read("completion-seen",[])]),baseline=store.read("completion-baseline",null),pendingKeys=new Set(),recent=store.read("recent",[]),queue=[],active=null,timer=null,audio=null;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
function save(){store.write("settings",settings);}
function acknowledge(event){
 for(const k of event.keys||[]){seen.add(k);pendingKeys.delete(k);}
 const all=[...seen],dated=all.filter(k=>k.startsWith('["completion",')),legacy=all.filter(k=>!k.startsWith('["completion",')).slice(-1500);
 seen=new Set([...legacy,...dated]);store.write("seen",legacy);store.write("completion-seen",dated);
}
function close(){clearTimeout(timer);active?.remove();active=null;timer=null;if(queue.length&&settings.enabled)play(queue.shift());}
async function enableAudio(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;audio??=new AC();await audio.resume();return audio.state==="running";}catch{return false;}}
function chime(){if(!settings.sound||!audio||audio.state!=="running")return;const now=audio.currentTime;[523.25,659.25,783.99].forEach((freq,i)=>{const osc=audio.createOscillator(),gain=audio.createGain(),start=now+i*.105;osc.type="sine";osc.frequency.value=freq;gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.055,start+.025);gain.gain.exponentialRampToValueAtTime(.001,start+.21);osc.connect(gain).connect(audio.destination);osc.start(start);osc.stop(start+.23);});}
function play(event){
 if(active){queue.push(event);return;}
 const reduced=!settings.motion||matchMedia("(prefers-reduced-motion: reduce)").matches;
 const phrase=pickPhrase(event.kind,{task:event.tasks[0]||"",project:event.project,chapter:event.chapter,count:event.tasks.length},recent,Math.random,settings.language);
 recent=[...recent,...phrase.keys].slice(-36);store.write("recent",recent);
 const root=el("section","reward-toast"+(reduced?" reward-reduced":""));root.setAttribute("role","status");root.setAttribute("aria-live","polite");root.dataset.kind=event.kind;
 const head=el("div","reward-head");head.append(el("span","reward-kicker",event.preview?"PREVIEW · 演示":event.catchUp?"WELCOME BACK · 进展补播":event.kind==="chapter"?"CHAPTER COMPLETE":event.kind==="unblocked"?"READY TO MOVE":"PROGRESS RECOGNIZED"));
 const x=el("button","reward-close","×");x.type="button";x.setAttribute("aria-label","关闭奖励提示");x.onclick=close;head.append(x);root.append(head);
 root.append(el("div","reward-praise",event.catchUp?"Look how far you’ve come!":phrase.title),el("div","reward-project",event.project+(event.chapter?" / "+event.chapter:"")));
 if(event.tasks.length){const list=el("ul","reward-tasks");for(const task of event.tasks.slice(0,6))list.append(el("li","",task));if(event.tasks.length>6)list.append(el("li","", "另有 "+(event.tasks.length-6)+" 项任务"));root.append(list);}
 if(Number.isFinite(event.from)&&Number.isFinite(event.to)&&event.to>=event.from){
  const row=el("div","reward-numbers");row.append(el("span","",event.from+"%"),el("strong","",event.to+"%"));const bar=el("div","reward-track");const base=el("div","reward-base"),gain=el("div","reward-growth");base.style.width=event.from+"%";gain.style.left=event.from+"%";gain.style.width=(event.to-event.from)+"%";bar.append(base,gain);root.append(row,bar,el("div","reward-gain","+"+(event.to-event.from)+" pp · 当前章节"));
 }
 if(event.details?.length){const detail=el("div","reward-batch");for(const e of event.details){if(e.kind==="chapter")detail.append(el("div","","章节完成："+e.project+" / "+e.chapter));else if(e.kind==="unblocked")detail.append(el("div","","恢复可行动："+e.project));else if(e.from!=null&&e.to!=null)detail.append(el("div","",e.project+" · "+e.from+"% → "+e.to+"%"));}root.append(detail);}
 root.append(el("p","reward-note",event.catchUp?"这些任务已在 Notion 中确认完成，欢迎回来。":phrase.note));document.body.append(root);active=root;if(!event.preview)acknowledge(event);chime();
 const arm=()=>{clearTimeout(timer);timer=setTimeout(close, event.tasks.length>3?10000:7500);};root.addEventListener("mouseenter",()=>clearTimeout(timer));root.addEventListener("mouseleave",arm);root.addEventListener("focusin",()=>clearTimeout(timer));root.addEventListener("focusout",e=>{if(!root.contains(e.relatedTarget))arm();});arm();
}
export function observeRewards(previous,next){
 if(next?.source!=="notion")return;
 const readAt=Date.parse(next.updatedAt);const now=Number.isFinite(readAt)?Math.min(readAt,Date.now()):Date.now();
 if(!Number.isFinite(baseline)){baseline=now;store.write("completion-baseline",baseline);}
 const excluded=new Set([...seen,...pendingKeys]);const live=detectRewards(previous,next,excluded);
 for(const e of live)for(const k of e.keys)excluded.add(k);
 const recovered=catchUpRewards(next,baseline,excluded,now);
 const events=[...live,...recovered];if(!events.length)return;
 for(const e of events)for(const k of e.keys)pendingKeys.add(k);
 if(!settings.enabled){for(const e of events)acknowledge(e);return;}
 for(const e of groupRewards(events))play(e);
}
export function mountRewards(){
 const menu=document.getElementById("reward-settings");if(!menu)return;
 const check=(label,key)=>{const wrap=el("label","reward-option");const input=el("input");input.type="checkbox";input.checked=!!settings[key];input.onchange=async()=>{if(key==="sound"&&input.checked&&!await enableAudio()){input.checked=false;}settings[key]=input.checked;save();if(key==="enabled"&&!input.checked){for(const e of queue)acknowledge(e);queue=[];close();}if(key==="sound"&&input.checked)chime();};wrap.append(input,document.createTextNode(label));return wrap;};
 menu.append(check("成就提示","enabled"),check("庆祝动画","motion"),check("奖励音效（需本页点击启用）","sound"));
 const lang=el("select");lang.setAttribute("aria-label","鼓励语标题语言");for(const [v,t] of [["mixed","中英混合"],["en","英文标题"],["zh","中文标题"]]){const o=el("option","",t);o.value=v;lang.append(o);}lang.value=settings.language;lang.onchange=()=>{settings.language=lang.value;save();};menu.append(lang);
 const preview=el("button","","预览奖励");preview.type="button";preview.onclick=async()=>{if(settings.sound)await enableAudio();if(active){clearTimeout(timer);active.remove();active=null;}play(previewEvent);};menu.append(preview,el("small","muted","仅在本机播放，不写入 Notion。首次使用建立基线；之后带完成时间的未播放任务可补播。"));
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&active)close();});
}
