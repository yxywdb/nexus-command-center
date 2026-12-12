import {readFile} from "node:fs/promises";
import {DemoProvider} from "../public/data/provider.js";

const course=JSON.parse(await readFile(new URL("../onboarding/new-to-nexus.json",import.meta.url),"utf8"));

// A read-only preview of the same material the assistant uses in Notion.
export async function tutorialSnapshot(){
 const snapshot=await new DemoProvider().getSnapshot();
 const chapters=course.chapters.map(({title,tasks},i)=>({
  id:title,title,status:i===0?"active":"planned",
  milestones:tasks.map(t=>({
   ...t,title:t.id+" "+t.title,order:Number(t.id.slice(1)),weight:1,
   status:t.id==="M01"?"current":"todo",dependency:t.dependency.join("、")||"无",
   evidence:"这是只读演示。实际验收后，由助手在你的 Notion 教程中记录证据。"
  }))
 }));
 const first=chapters[0].milestones[0];
 const project={
  id:"new-to-nexus",name:course.name,status:"进行中",actionStatus:"self",priority:"中",
  chapters,currentChapterId:chapters[0].id,currentMilestone:first.title,nextAction:first.next,
  source:"教程预览 · "+course.version,basis:"每章四项，按当前章计数。",
  body:"点击章节中的任务查看练习。要保存进度，请把 README 的启动语发给助手。"
 };
 snapshot.projects=[project,...snapshot.projects.slice(0,3)];
 snapshot.dailyPlan.entries.unshift({start:"08:30",end:"08:45",projectId:project.id,
  project:project.name,task:"了解教程路线",priority:"中",outcome:"找到第一项练习"});
 return snapshot;
}
