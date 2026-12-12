// Pointer drag on a dedicated grip avoids conflicts with filters, links and selection.
// The visible target slot determines insertion; hidden cards keep their original slots.
let cancelCurrent=null;
export function cancelDrag(){cancelCurrent?.();}
export function attachReorder(list,onMove){
 const cards=()=>[...list.querySelectorAll("[data-project-id]")];
 for(const card of cards()){
  const handle=card.querySelector(".drag-handle");if(!handle)continue;
  handle.addEventListener("keydown",e=>{
   const delta={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[e.key];if(!delta)return;
   e.preventDefault();e.stopPropagation();const all=cards(),i=all.indexOf(card),target=all[i+delta];
   if(target)onMove(card.dataset.projectId,target.dataset.projectId);
  });
  handle.addEventListener("pointerdown",e=>{
   if(!e.isPrimary||e.button!==0)return;
   e.preventDefault();e.stopPropagation();cancelDrag();handle.focus({preventScroll:true});
   const pointer=e.pointerId,startX=e.clientX,startY=e.clientY;let x=startX,y=startY,dragged=false,target=null,frame=0,ghost=null;
   const pane=list.closest(".project-pane");
   handle.setPointerCapture(pointer);
   const clearTarget=()=>{target?.classList.remove("drop-target");target=null;};
   function locate(){
    const hit=document.elementFromPoint(x,y)?.closest("[data-project-id]");
    const next=hit&&list.contains(hit)&&hit!==card?hit:null;
    if(next!==target){clearTarget();target=next;target?.classList.add("drop-target");}
    if(ghost){ghost.style.left=(x+12)+"px";ghost.style.top=(y+12)+"px";}
   }
   function tick(){
    if(!dragged)return;
    if(pane){const r=pane.getBoundingClientRect(),edge=44;let speed=0;if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){if(y<r.top+edge)speed=-Math.ceil((r.top+edge-y)/4);else if(y>r.bottom-edge)speed=Math.ceil((y-r.bottom+edge)/4);}if(speed){if(pane.scrollHeight>pane.clientHeight)pane.scrollTop+=speed;else window.scrollBy(0,speed);}}
    locate();frame=requestAnimationFrame(tick);
   }
   function cleanup(){
    cancelAnimationFrame(frame);clearTarget();card.classList.remove("is-dragging");list.classList.remove("is-reordering");ghost?.remove();
    handle.removeEventListener("pointermove",move);handle.removeEventListener("pointerup",finish);handle.removeEventListener("pointercancel",cancel);handle.removeEventListener("lostpointercapture",cancel);document.removeEventListener("keydown",escape);
    cancelCurrent=null;if(handle.hasPointerCapture(pointer))handle.releasePointerCapture(pointer);
   }
   function move(ev){
    if(ev.pointerId!==pointer)return;x=ev.clientX;y=ev.clientY;
    if(!dragged&&Math.hypot(x-startX,y-startY)>5){dragged=true;card.classList.add("is-dragging");list.classList.add("is-reordering");ghost=document.createElement("div");ghost.className="drag-ghost";ghost.textContent=card.querySelector(".project-title")?.textContent||"项目";document.body.append(ghost);tick();}
    if(dragged)locate();
   }
   function finish(ev){if(ev.pointerId!==pointer)return;x=ev.clientX;y=ev.clientY;if(dragged)locate();const id=dragged&&target?target.dataset.projectId:null;cleanup();if(id)onMove(card.dataset.projectId,id);}
   function cancel(){cleanup();}
   function escape(ev){if(ev.key==="Escape"){ev.preventDefault();cancel();}}
   cancelCurrent=cancel;
   handle.addEventListener("pointermove",move);handle.addEventListener("pointerup",finish);handle.addEventListener("pointercancel",cancel);handle.addEventListener("lostpointercapture",cancel);document.addEventListener("keydown",escape);
  });
 }
}
