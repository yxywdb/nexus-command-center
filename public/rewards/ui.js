import {pickPhrase} from "./phrases.js";
import {detectRewards,catchUpRewards,groupRewards,previewEvent} from "./engine.js";
import {mergeSettlement,excludedKeys,pendingCount,settleLedger} from "./settlement.js";
import {victoryChime} from "./sound.js";
const store={read(k,d){try{return JSON.parse(localStorage.getItem("nexus-reward-"+k))??d;}catch{return d;}},write(k,v){try{localStorage.setItem("nexus-reward-"+k,JSON.stringify(v));return true;}catch{return false;}}};
let settings={enabled:true,sound:false,language:"mixed",motion:true,...store.read("settings",{})};
const ledgerKey="settlement-v2";
let ledger=mergeSettlement({acknowledged:[...store.read("seen",[]),...store.read("completion-seen",[])]},store.read(ledgerKey,{})),baseline=store.read("completion-baseline",null),recent=store.read("recent",[]),active=null,timer=null,audio=null,storageFailed=false,soundAt=-Infinity,liveReady=false;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
function save(){store.write("settings",settings);}
function reloadLedger(){ledger=mergeSettlement(ledger,store.read(ledgerKey,{}));}
function showPending(){
 const n=document.getElementById("reward-pending"),count=liveReady&&settings.enabled?pendingCount(ledger):0;if(n){n.hidden=!count;n.textContent=count?" · "+count+" 待结算":"";n.title="点击 Nexus 页面即可统一结算";}
 const hint=document.getElementById("reward-storage-hint");if(hint)hint.textContent=storageFailed?"浏览器存储不可用；待结算记录可能无法跨重启保留。":"仅本机记录；点击页面统一结算，不写入 Notion。";
}
function persist(){storageFailed=!store.write(ledgerKey,ledger);showPending();}
function close(){clearTimeout(timer);active?.remove();active=null;timer=null;}
async function enableAudio(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;audio??=new AC();if(audio.state!=="running")await audio.resume();return audio.state==="running";}catch{return false;}}
function chime(){if(!settings.sound||performance.now()-soundAt<750)return;if(victoryChime(audio))soundAt=performance.now();}
function settle(){
 if(!liveReady||!settings.enabled||active||document.visibilityState!=="visible")return;
 reloadLedger();const batch=settleLedger(ledger);if(!batch.events.length){showPending();return;}
 const event=groupRewards(batch.events)[0];if(!event)return;
 // Show first, then acknowledge in one persisted ledger update. A crash before
 // acknowledgement may replay, but must not silently discard unshown progress.
 play({...event,settlement:true});ledger=batch.ledger;persist();
}
function play(event){
 if(active)return;
 const reduced=!settings.motion||matchMedia("(prefers-reduced-motion: reduce)").matches;
 const phrase=pickPhrase(event.kind,{task:event.tasks[0]||"",project:event.project,chapter:event.chapter,count:event.tasks.length},recent,Math.random,settings.language);
 recent=[...recent,...phrase.keys].slice(-36);store.write("recent",recent);
 const root=el("section","reward-toast"+(reduced?" reward-reduced":""));root.setAttribute("role","status");root.setAttribute("aria-live","polite");root.dataset.kind=event.kind;
 const head=el("div","reward-head");head.append(el("span","reward-kicker",event.preview?"PREVIEW · 演示":event.settlement?"PROGRESS SETTLEMENT · 进展结算":event.catchUp?"WELCOME BACK · 进展补播":event.kind==="chapter"?"CHAPTER COMPLETE":event.kind==="unblocked"?"READY TO MOVE":"PROGRESS RECOGNIZED"));
 const x=el("button","reward-close","×");x.type="button";x.setAttribute("aria-label","关闭奖励提示");x.onclick=close;head.append(x);root.append(head);
 root.append(el("div","reward-praise",event.catchUp&&!event.settlement?"Look how far you’ve come!":phrase.title),el("div","reward-project",event.project+(event.chapter?" / "+event.chapter:"")));
 if(event.tasks.length){if(event.settlement)root.append(el("p","reward-count","本次结算 · "+event.tasks.length+" 项已完成任务"));const list=el("ul","reward-tasks");for(const task of event.tasks)list.append(el("li","",task));root.append(list);}
 if(Number.isFinite(event.from)&&Number.isFinite(event.to)&&event.to>=event.from){
  const row=el("div","reward-numbers");row.append(el("span","",event.from+"%"),el("strong","",event.to+"%"));const bar=el("div","reward-track");const base=el("div","reward-base"),gain=el("div","reward-growth");base.style.width=event.from+"%";gain.style.left=event.from+"%";gain.style.width=(event.to-event.from)+"%";bar.append(base,gain);root.append(row,bar,el("div","reward-gain","+"+(event.to-event.from)+" pp · 当前章节"));
 }
 if(event.details?.length){const detail=el("div","reward-batch");for(const e of event.details){if(e.kind==="chapter")detail.append(el("div","","章节完成："+e.project+" / "+e.chapter));else if(e.kind==="unblocked")detail.append(el("div","","恢复可行动："+e.project));else if(e.from!=null&&e.to!=null)detail.append(el("div","",e.project+" · "+e.from+"% → "+e.to+"%"));}root.append(detail);}
 root.append(el("p","reward-note",event.settlement?"这段时间的进展已记录，按自己的节奏继续。":event.catchUp?"这些任务已在 Notion 中确认完成，欢迎回来。":phrase.note));document.body.append(root);active=root;if(event.preview)chime();
 const arm=()=>{clearTimeout(timer);if(event.tasks.length<=6)timer=setTimeout(close, event.tasks.length>3?12000:8500);};root.addEventListener("mouseenter",()=>clearTimeout(timer));root.addEventListener("mouseleave",arm);root.addEventListener("focusin",()=>clearTimeout(timer));root.addEventListener("focusout",e=>{if(!root.contains(e.relatedTarget))arm();});arm();
}
export function observeRewards(previous,next){
 liveReady=next?.source==="notion";if(!liveReady){showPending();return;}
 reloadLedger();
 const readAt=Date.parse(next.updatedAt),now=Number.isFinite(readAt)?Math.min(readAt,Date.now()):Date.now();
 const savedBaseline=store.read("completion-baseline",null);if(Number.isFinite(savedBaseline))baseline=savedBaseline;
 if(!Number.isFinite(baseline)){baseline=now;store.write("completion-baseline",baseline);}
 const excluded=excludedKeys(ledger),live=detectRewards(previous,next,excluded);
 for(const e of live)for(const k of e.keys)excluded.add(k);
 const recovered=catchUpRewards(next,baseline,excluded,now);
 const events=[...live,...recovered];ledger=mergeSettlement(ledger,{pending:events});
 if(!settings.enabled)ledger=settleLedger(ledger).ledger;
 persist();
 // Only a genuine observed completion sounds once per refresh batch. Recovered
 // history is silent; visual settlement requires an explicit user click.
 if(settings.enabled&&live.some(e=>e.tasks.length))chime();
}
export function mountRewards(){
 const menu=document.getElementById("reward-settings");if(!menu)return;
 const check=(label,key)=>{const wrap=el("label","reward-option");const input=el("input");input.type="checkbox";input.checked=!!settings[key];input.onchange=async()=>{if(key==="sound"&&input.checked&&!await enableAudio()){input.checked=false;}settings[key]=input.checked;save();if(key==="enabled"&&!input.checked){reloadLedger();ledger=settleLedger(ledger).ledger;persist();close();}showPending();if(key==="sound"&&input.checked)chime();};wrap.append(input,document.createTextNode(label));return wrap;};
 menu.append(check("成就反馈（关闭将不再积累奖励）","enabled"),check("结算动画","motion"),check("完成音效（每次打开页面需点击启用）","sound"));
 const lang=el("select");lang.setAttribute("aria-label","鼓励语标题语言");for(const [v,t] of [["mixed","中英混合"],["en","英文标题"],["zh","中文标题"]]){const o=el("option","",t);o.value=v;lang.append(o);}lang.value=settings.language;lang.onchange=()=>{settings.language=lang.value;save();};menu.append(lang);
 const preview=el("button","","预览奖励");preview.type="button";preview.onclick=async()=>{if(settings.sound)await enableAudio();if(active)close();play(previewEvent);};const hint=el("small","muted");hint.id="reward-storage-hint";menu.append(preview,hint);showPending();
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&active)close();});
 document.addEventListener("click",e=>{if(!e.isTrusted)return;if(settings.enabled&&settings.sound)void enableAudio();if(e.target instanceof Element&&e.target.closest(".feedback-panel,.feedback-trigger,.reward-menu,.reward-toast,a[target=\"_blank\"],input,textarea,select,label"))return;settle();},true);
 window.addEventListener("storage",e=>{if(e.key==="nexus-reward-"+ledgerKey){reloadLedger();showPending();}});
}
