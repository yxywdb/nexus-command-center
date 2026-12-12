import test from "node:test";import assert from "node:assert/strict";import {activeChapter,chapterProgress,visibleProjects} from "../public/domain.js";import {demo} from "../public/data/demo.js";import {DemoProvider} from "../public/data/provider.js";
test("chapter only and next milestone delta",()=>assert.deepEqual(chapterProgress(activeChapter(demo.projects[0])),{current:40,after:60,gain:20,done:2,total:5}));
test("undefined scope stays unknown",()=>assert.equal(chapterProgress(activeChapter(demo.projects[3])),null));
test("external waiting without active milestone",()=>assert.equal(chapterProgress(activeChapter(demo.projects[1])).gain,0));
test("search and responsibility filter",()=>assert.equal(visibleProjects(demo.projects,{query:"Harbor",status:"parallel"}).length,1));
test("invalid weights",()=>assert.equal(chapterProgress({milestones:[{weight:-1,status:"done"}]}),null));
test("demo provider does not mutate fixture",async()=>{const p=new DemoProvider();(await p.getSnapshot()).projects.pop();assert.equal((await p.getSnapshot()).projects.length,12);});

test("lifecycle and priority intersect",()=>{const result=visibleProjects(demo.projects,{lifecycle:"进行中",priority:"高"});assert.equal(result.length,3);assert.ok(result.every(p=>p.status==="进行中"&&p.priority==="高"));});
test("filter all returns twelve demo projects",()=>assert.equal(visibleProjects(demo.projects).length,12));
