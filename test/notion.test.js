import test from "node:test";import assert from "node:assert/strict";
import {property,normalizeProject,attachChapters,parseSchedule} from "../server/notion.mjs";
import {chapterProgress,activeChapter} from "../public/domain.js";
const rt=t=>[{plain_text:t}];
test("Notion text and unknown number",()=>{const p={properties:{"项目名称":{type:"title",title:rt("Example")},"章节已完成":{type:"number",number:0}}};assert.equal(property(p,"项目名称"),"Example");assert.equal(property(p,"章节已完成"),0);assert.equal(property(p,"缺失"),null);});
test("chapter suffix mapping and no invented history",()=>{const p={currentChapter:"01 原型（本地）",reportedCounts:{done:1,total:2},warnings:[],chapters:[]};attachChapters(p,[{chapter:"01 原型",order:1,status:"done",weight:1},{chapter:"01 原型",order:2,status:"current",weight:1}]);assert.equal(chapterProgress(activeChapter(p)).current,50);assert.equal(chapterProgress(activeChapter(p)).after,100);});
test("reported counts fallback has no invented gain",()=>{const p={currentChapter:"01",reportedCounts:{done:2,total:5},warnings:[]};attachChapters(p,[]);assert.equal(chapterProgress(activeChapter(p)).current,40);assert.equal(chapterProgress(activeChapter(p)).gain,0);});
test("schedule table with six fields",()=>{const row=xs=>({type:"table_row",table_row:{cells:xs.map(rt)}});const b=[{type:"table",children:[row(["开始时间","结束时间","项目","任务","优先级","预期产出"]),row(["09:00","10:00","Demo","Test","高","Record"])]}];assert.deepEqual(parseSchedule(b,[{id:"x",name:"Demo"}]),[{start:"09:00",end:"10:00",project:"Demo",task:"Test",priority:"高",outcome:"Record",projectId:"x"}]);});
