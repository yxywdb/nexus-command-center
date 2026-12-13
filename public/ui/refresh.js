// All refresh feedback is tied to actual request completion, never a guessed duration.
export function createRefreshFeedback(button,notice){
 const spinner=button.querySelector(".refresh-spinner"),label=button.querySelector(".refresh-label");
 let timer;
 function clear(){clearTimeout(timer);notice.classList.remove("show","success","partial","error");notice.textContent="";}
 return {
  start(full=false){clear();button.disabled=true;button.setAttribute("aria-busy","true");button.classList.add("is-loading");spinner.hidden=false;label.textContent=full?"正在完整刷新":"正在刷新";},
  finish({manual=false,result="success"}={}){
   button.disabled=false;button.setAttribute("aria-busy","false");button.classList.remove("is-loading");spinner.hidden=true;label.textContent="刷新数据";
   if(!manual)return;
   clear();notice.textContent=result==="error"?"刷新失败，请查看状态":result==="partial"?"数据已刷新（有提示）":"数据已刷新";
   notice.classList.add(result);void notice.offsetWidth;notice.classList.add("show");timer=setTimeout(clear,result==="error"?4400:2500);
  }
 };
}

export function bindRefresh(button,refresh){
 const holdMs=1500,tapMs=250;
 let pointer=null,started=0,timer,frame,suppress=false;
 function reset(){
  clearTimeout(timer);
  cancelAnimationFrame(frame);
  pointer=null;
  button.classList.remove("holding");
  button.style.removeProperty("--held");
 }
 function cancel(){
  if(pointer===null)return;
  suppress=true;
  reset();
 }
 function draw(){
  const elapsed=performance.now()-started;
  if(elapsed>=tapMs){
   button.classList.add("holding");
   button.style.setProperty("--held",Math.min(100,elapsed/holdMs*100)+"%");
  }
  frame=requestAnimationFrame(draw);
 }
 button.addEventListener("pointerdown",e=>{
  if(button.disabled||!e.isPrimary||e.button!==0)return;
  suppress=false;
  pointer=e.pointerId;
  started=performance.now();
  frame=requestAnimationFrame(draw);
  timer=setTimeout(()=>{
   cancel();
   if(!button.disabled)refresh(true);
  },holdMs);
 });
 button.addEventListener("pointerup",e=>{
  if(pointer!==e.pointerId)return;
  suppress=performance.now()-started>=tapMs;
  reset();
 });
 for(const event of ["pointercancel","pointerleave","lostpointercapture"])
  button.addEventListener(event,e=>{if(e.pointerId===pointer)cancel();});
 button.addEventListener("pointermove",e=>{
  if(pointer!==e.pointerId)return;
  const r=button.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cancel();
 });
 window.addEventListener("blur",cancel);
 document.addEventListener("visibilitychange",cancel);
 button.addEventListener("contextmenu",e=>e.preventDefault());
 button.addEventListener("click",e=>{
  if(!button.disabled&&(!suppress||e.detail===0))refresh(e.shiftKey===true);
 });
}
