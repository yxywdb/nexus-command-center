export const actionLabels={self:"等我行动",external:"等待他人",parallel:"双方并行",inactive:"暂无需行动",unknown:"待确认"};
export const milestoneLabels={done:"已完成",current:"当前任务",in_progress:"进行中",todo:"未开始"};
export function chapterProgress(chapter){
 const ms=chapter?.milestones;
 if(!Array.isArray(ms)||!ms.length){
  const r=chapter?.reportedCounts;
  if(!r||!Number.isInteger(r.done)||!Number.isInteger(r.total)||r.total<=0||r.done<0||r.done>r.total)return null;
  const current=Math.round(100*r.done/r.total);return {current,after:current,gain:0,done:r.done,total:r.total};
 }
 if(ms.some(m=>!Number.isFinite(m.weight)||m.weight<0))return null;
 const total=ms.reduce((s,m)=>s+m.weight,0);if(total<=0)return null;
 const done=ms.filter(m=>m.status==="done").reduce((s,m)=>s+m.weight,0);
 const next=ms.find(m=>m.status==="current");
 const current=Math.round(100*done/total),after=Math.round(100*(done+(next?.weight??0))/total);
 return {current,after,gain:after-current,done:ms.filter(m=>m.status==="done").length,total:ms.length};
}
export function activeChapter(project){return project.chapters?.find(c=>c.id===project.currentChapterId)??null;}
export function visibleProjects(projects,{query="",status="all",lifecycle="all",priority="all"}={}){
 const q=query.trim().toLocaleLowerCase();
 return projects.filter(p=>(status==="all"||p.actionStatus===status)&&(lifecycle==="all"||(p.status||"待确认")===lifecycle)&&(priority==="all"||(p.priority||"未设定")===priority)&&(!q||[p.name,p.nextAction,p.waitingFor,p.currentMilestone,activeChapter(p)?.title,activeChapter(p)?.milestones?.find(m=>m.status==="current")?.title].some(s=>String(s??"").toLocaleLowerCase().includes(q))));
}
