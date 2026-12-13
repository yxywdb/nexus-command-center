import {feedbackFormId} from "../feedback-config.js";
import {feedbackEndpoint,submitFeedback} from "./feedback-data.js";
export function mountFeedback(){
 const trigger=document.getElementById("feedback-trigger"),panel=document.getElementById("feedback-panel"),form=document.getElementById("feedback-form");
 if(!trigger||!panel||!form)return;
 const close=document.getElementById("feedback-close"),send=document.getElementById("feedback-send"),status=document.getElementById("feedback-status"),message=document.getElementById("feedback-message"),count=document.getElementById("feedback-count");
 let busy=false,lastSent=-Infinity;
 const configured=!!feedbackEndpoint(feedbackFormId);
 function showStatus(text,kind=""){status.textContent=text;status.dataset.kind=kind;}
 function position(){
  if(panel.hidden)return;
  const r=trigger.getBoundingClientRect(),w=document.documentElement.clientWidth,h=window.innerHeight;
  const width=Math.max(0,Math.min(410,w-24));
  const bottom=r.top>180?Math.max(12,h-r.top+8):12;
  panel.style.width=width+"px";panel.style.left=Math.max(12,Math.min(r.left,w-width-12))+"px";
  panel.style.bottom=bottom+"px";panel.style.maxHeight=Math.max(80,h-bottom-12)+"px";
 }
 function toggle(open,restore=false){
  panel.hidden=!open;trigger.setAttribute("aria-expanded",String(open));if(open){position();document.getElementById("feedback-title").focus({preventScroll:true});}else if(restore)trigger.focus({preventScroll:true});
 }
 trigger.addEventListener("click",()=>toggle(panel.hidden,true));close.addEventListener("click",()=>toggle(false,true));
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden){e.preventDefault();toggle(false,true);}});
 document.addEventListener("pointerdown",e=>{if(!panel.hidden&&!panel.contains(e.target)&&!trigger.contains(e.target))toggle(false);});
 window.addEventListener("resize",position);window.addEventListener("scroll",position,{passive:true});
 message.addEventListener("input",()=>{count.textContent=message.value.length+"/2000";});
 send.disabled=!configured;
 if(!configured)showStatus("邮件反馈暂未开通，表单可预览。");
 form.addEventListener("submit",async e=>{
  e.preventDefault();if(!configured||busy)return;
  if(performance.now()-lastSent<15000){showStatus("请稍后再提交下一条反馈。","error");return;}
  const data=new FormData(form);if(!message.value.trim()){showStatus("请填写反馈内容。","error");message.focus();return;}
  busy=true;send.disabled=true;form.setAttribute("aria-busy","true");send.textContent="发送中…";showStatus("");
  try{
   await submitFeedback(feedbackFormId,{category:data.get("category"),message:data.get("message"),contact:data.get("contact")||"",trap:data.get("_gotcha")||""},{signal:AbortSignal.timeout(15000)});
   lastSent=performance.now();form.reset();count.textContent="0/2000";showStatus("反馈已提交，感谢你的建议。","success");
  }catch(error){showStatus(error.message,"error");}
  finally{busy=false;send.disabled=!configured;send.textContent="发送反馈";form.removeAttribute("aria-busy");}
 });
}
