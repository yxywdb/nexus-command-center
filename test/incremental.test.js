import test from "node:test";
import assert from "node:assert/strict";
import {readConfig,createNotionProvider} from "../server/notion.mjs";
import {bindRefresh} from "../public/ui/refresh.js";

test("refresh reads current rows, reuses unchanged bodies and queues just one full read",async()=>{
 const id=n=>String(n).padStart(32,"0");
 const config=await readConfig({NOTION_API_KEY:"example",NOTION_PROJECTS_DATA_SOURCE_ID:id(1)});
 const name=config.map.projects.name;
 let title="A",edited="v1",body="one",queries=0,reads=0,schemas=0;
 const provider=createNotionProvider(config,{delay:0,fetchImpl:async url=>{
  const path=new URL(url).pathname;
  if(path.endsWith("/query")){
   queries++;
   return Response.json({results:[{object:"page",id:id(2),last_edited_time:edited,properties:{[name]:{type:"title",title:[{plain_text:title}]}}}]});
  }
  if(path.endsWith("/children")){
   reads++;
   return Response.json({results:[{type:"paragraph",paragraph:{rich_text:[{plain_text:body}]}}]});
  }
  schemas++;
  return Response.json({properties:{[name]:{type:"title"}}});
 }});
 const get=opts=>provider.getSnapshot(opts).then(s=>s.projects[0]);
 assert.equal((await get()).body,"one");
 title="B";
 assert.equal((await get()).name,"A");
 assert.equal((await get({force:true})).name,"B");
 assert.deepEqual([queries,reads,schemas],[2,1,1]);
 edited="v2";body="two";
 assert.equal((await get({force:true})).body,"two");
 body="three";
 const results=await Promise.all([get({force:true}),get({full:true}),get({full:true})]);
 assert.deepEqual(results.map(p=>p.body),["two","three","three"]);
 assert.deepEqual([queries,reads,schemas],[5,3,2]);
});

test("tap, cancelled press, pointer exit, full hold and keyboard activation",async t=>{
 const button=new EventTarget(),calls=[],styles=new Map();
 Object.assign(button,{classList:{add(){},remove(){}},style:{setProperty:(k,v)=>styles.set(k,v),removeProperty:k=>styles.delete(k)}});
 Object.assign(globalThis,{window:new EventTarget(),document:new EventTarget(),requestAnimationFrame:fn=>setTimeout(fn,16),cancelAnimationFrame:clearTimeout});
 t.after(()=>{for(const key of ["window","document","requestAnimationFrame","cancelAnimationFrame"])delete globalThis[key];});
 bindRefresh(button,full=>calls.push(full));
 const emit=(type,detail=1)=>button.dispatchEvent(Object.assign(new Event(type),{pointerId:1,isPrimary:true,button:0,detail}));
 const release=()=>{emit("pointerup");emit("click");};
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 emit("pointerdown");release();
 emit("pointerdown");await wait(350);
 assert.ok(parseFloat(styles.get("--held"))>0);
 release();
 assert.equal(styles.size,0);
 emit("pointerdown");emit("pointerleave");release();
 assert.deepEqual(calls,[false]);
 emit("pointerdown");await wait(1600);release();
 assert.deepEqual(calls,[false,true]);
 emit("click",0);
 assert.deepEqual(calls,[false,true,false]);
});
