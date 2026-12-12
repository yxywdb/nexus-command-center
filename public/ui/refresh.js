// All refresh feedback is tied to actual request completion, never a guessed duration.
export function createRefreshFeedback(button,notice){
 const spinner=button.querySelector(".refresh-spinner"),label=button.querySelector(".refresh-label");
 let timer;
 function clear(){clearTimeout(timer);notice.classList.remove("show","success","partial","error");notice.textContent="";}
 return {
  start(){clear();button.disabled=true;button.setAttribute("aria-busy","true");button.classList.add("is-loading");spinner.hidden=false;label.textContent="正在刷新";},
  finish({manual=false,result="success"}={}){
   button.disabled=false;button.setAttribute("aria-busy","false");button.classList.remove("is-loading");spinner.hidden=true;label.textContent="刷新数据";
   if(!manual)return;
   clear();notice.textContent=result==="error"?"刷新失败，请查看状态":result==="partial"?"数据已刷新（有提示）":"数据已刷新";
   notice.classList.add(result);void notice.offsetWidth;notice.classList.add("show");timer=setTimeout(clear,result==="error"?4400:2500);
  }
 };
}
