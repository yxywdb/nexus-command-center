import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {tutorialSnapshot} from "../server/tutorial.mjs";
import {activeChapter, chapterProgress} from "../public/domain.js";
import {findQuest, questPath, trackerSteps} from "../public/quest.js";
import {taskDetail} from "../server/task-content.mjs";
import {detectRewards, catchUpRewards, groupRewards} from "../public/rewards/engine.js";
import {mergeSettlement, settleLedger, excludedKeys} from "../public/rewards/settlement.js";

const json=async path=>JSON.parse(await readFile(new URL(path,import.meta.url),"utf8"));
const course=await json("../onboarding/new-to-nexus.json");

test("tutorial opens at 0/4 with one focus; every exercise can be reached in order",async()=>{
 const {source,projects}=await tutorialSnapshot();
 assert.equal(course.version,(await json("../package.json")).version);
 assert.equal(source,"demo");
 const [p]=projects;
 assert.equal(p.name,"New to Nexus");
 assert.equal(p.chapters.length,4);
 assert.equal(chapterProgress(activeChapter(p)).current,0);
 const all=p.chapters.flatMap(c=>c.milestones);
 assert.deepEqual(all.filter(t=>t.status==="current").map(t=>t.id),["M01"]);
 const seen=new Set();
 for(const c of p.chapters){
  assert.equal(c.milestones.length,4);
  for(const m of c.milestones){
   assert.equal(findQuest(projects,questPath(p,c,m)).m,m);
   assert.ok(m.objective&&m.next&&m.acceptance&&m.steps.length);
   const task=course.chapters.flatMap(x=>x.tasks).find(t=>t.id===m.id);
   assert.ok(task.dependency.every(id=>seen.has(id)));
   if(m.id==="M08")assert.ok(!task.dependency.includes("M07"));
   seen.add(m.id);
  }
 }
 assert.equal(seen.size,16);
 assert.ok(trackerSteps(all[5],all[5].next).remaining.length>0);
});

test("the documented Notion headings and list blocks survive task extraction",()=>{
 const block=(type,plain_text)=>({type,[type]:{rich_text:[{plain_text}]}});
 for(const t of course.chapters.flatMap(c=>c.tasks)){
  const blocks=[];
  for(const [name,body] of [["任务目标",t.objective],["行动步骤",t.steps],["前置依赖",t.dependency.join("、")||"无"],["验收标准",t.acceptance],["任务记录","读回结果"]]){
   blocks.push(block("heading_2",name));
   if(Array.isArray(body))blocks.push(...body.map(step=>block("bulleted_list_item",step)));
   else blocks.push(block("paragraph",body));
  }
  const detail=taskDetail(blocks);
  assert.equal(detail.objective,t.objective);
  assert.deepEqual(detail.steps,t.steps);
  assert.equal(detail.acceptance,t.acceptance);
  assert.equal(detail.evidence,"读回结果");
 }
});

test("synthetic tutorial: focus switch gives no credit; M09 and M10 settle together; only M11 recovers",async()=>{
 const [p]=(await tutorialSnapshot()).projects;
 const [,two,three]=p.chapters;
 p.currentChapterId=two.id;
 const tasks=p.chapters.flatMap(c=>c.milestones);
 for(const t of tasks.slice(0,6))t.status="done";
 const [, ,a,b]=two.milestones;
 const [x,y,z]=three.milestones;
 const snapshot=()=>structuredClone({source:"notion",projects:[p]});
 a.status="current";
 const before=snapshot();
 a.status="in_progress"; b.status="current";
 assert.equal(chapterProgress(two).current,50);
 assert.deepEqual(detectRewards(before,snapshot()),[]);
 a.status=b.status="done";
 p.currentChapterId=three.id;
 x.status="current";
 const baseline=Date.parse("2026-01-01T00:00:00Z");
 const complete=(t,n)=>{t.status="done";t.completedAt=new Date(baseline+1000*n).toISOString();};
 const start=snapshot();
 complete(x,1);y.status="current";
 const one=snapshot();
 complete(y,2);z.status="current";
 const twoDone=snapshot();
 const {events,ledger}=settleLedger(mergeSettlement({pending:detectRewards(start,one)},{pending:detectRewards(one,twoDone)}));
 assert.deepEqual(groupRewards(events)[0].tasks.map(t=>t.split(" · ").at(-1)),[x.title,y.title]);
 complete(z,3);
 const recovered=catchUpRewards(snapshot(),baseline,excludedKeys(ledger),baseline+4000);
 assert.deepEqual(recovered.flatMap(e=>e.tasks),[z.title]);
 const after=settleLedger(mergeSettlement(ledger,{pending:recovered})).ledger;
 assert.deepEqual(catchUpRewards(snapshot(),baseline,excludedKeys(after),baseline+5000),[]);
});
