import test from "node:test";import assert from "node:assert/strict";
import {taskDetail} from "../server/task-content.mjs";
import {questState,questNumber,questPath,findQuest,questReward,safeLink,trackerSteps} from "../public/quest.js";

test("tracker counts additional steps after exclusions and preserves order and original task",()=>{
 const steps=Object.freeze(["任务。","复 核！","准备","检查","写入"," 准备 "," ","提交","验证","验证"]);
 const m=Object.freeze({title:"任务",steps});
 assert.deepEqual(trackerSteps(m,"复核"),{preview:["准备","检查","写入"],remaining:["提交","验证"]});
});
test("tracker has no overflow through three steps, and one at four",()=>{
 const steps=["一","二","三","四"];
 assert.deepEqual(trackerSteps(undefined,""),{preview:[],remaining:[]});
 assert.deepEqual(trackerSteps({steps},"四"),{preview:["一","二","三"],remaining:[]});
 assert.deepEqual(trackerSteps({steps},"其他"),{preview:["一","二","三"],remaining:["四"]});
});
const b=(type,t,extra={})=>({type,[type]:{rich_text:[{plain_text:t,annotations:{bold:true},href:"https://example.com"}],...extra}});
test("section paragraphs and native lists stay in their actual sections",()=>{const d=taskDetail([b("heading_2","任务目标"),b("paragraph","目标正文"),b("heading_2","行动步骤"),b("paragraph","步骤正文"),b("bulleted_list_item","列表"),b("heading_2","前置依赖"),b("paragraph","依赖正文"),b("heading_2","验收标准"),b("paragraph","验收正文"),b("heading_2","已有证据及边界"),b("paragraph","证据正文")]);assert.equal(d.objective,"目标正文");assert.deepEqual(d.steps,["步骤正文","列表"]);assert.equal(d.dependency,"依赖正文");assert.equal(d.acceptance,"验收正文");assert.equal(d.evidence,"证据正文");assert.equal(d.sections.objective[0].runs[0].bold,true);assert.equal(d.sections.steps[1].type,"bulleted_list_item");});
test("checkbox states and unknown section are preserved but not inferred",()=>{const d=taskDetail([b("heading_2","行动步骤"),b("to_do","已核实",{checked:true}),b("heading_2","其他"),b("paragraph","说明")]);assert.equal(d.sections.steps[0].checked,true);assert.equal(d.bodyBlocks.length,4);assert.deepEqual(d.steps,["已核实"]);});
test("state, route, safe links and numbering",()=>{const m={id:"1",title:"M05 Demo",order:5,status:"current",weight:1},c={id:"chapter/1",milestones:[m]},p={id:"p",currentChapterId:c.id,actionStatus:"external",chapters:[c]};assert.equal(questState(p,m).kind,"waiting");assert.equal(questState({...p,actionStatus:"parallel"},m).kind,"ready");assert.equal(questNumber(m),"");assert.equal(questNumber({...m,title:"Demo"}),"M05");assert.equal(findQuest([p],questPath(p,c,m)).m,m);assert.equal(safeLink("javascript:alert(1)"),null);assert.equal(safeLink("https://user:pass@example.com"),null);});
test("progress preview uses actual selected milestone, no invented gain",()=>{const m={status:"current",weight:2},next={status:"todo",weight:1,title:"Next"},c={id:"a",milestones:[{status:"done",weight:1},m,next]},p={currentChapterId:"a"};assert.deepEqual(questReward(p,c,m),{from:25,to:75,gain:50,next:"Next",chapterComplete:false});assert.equal(questReward(p,c,next),null);assert.equal(questReward(p,{...c,milestones:[m,{status:"unknown",weight:1}]},m),null);});
