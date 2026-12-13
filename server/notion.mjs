import {taskDetail} from "./task-content.mjs";
import {readFile} from "node:fs/promises";
import {setTimeout as sleep} from "node:timers/promises";
const defaults=JSON.parse(await readFile(new URL("../config/field-map.example.json",import.meta.url),"utf8"));
const apiVersion="2025-09-03";
const uuid=s=>{const v=String(s||"").replaceAll("-","");if(!/^[0-9a-f]{32}$/i.test(v))throw Error("Notion data source ID 格式无效");return v.toLowerCase();};
export async function readConfig(env){if(!env.NOTION_API_KEY)throw Error("请在本机 .env 设置 NOTION_API_KEY");let map={};if(env.NEXUS_FIELD_MAP_PATH){try{map=JSON.parse(await readFile(env.NEXUS_FIELD_MAP_PATH,"utf8"));}catch{throw Error("无法读取字段映射 JSON");}}const zone=env.NEXUS_TIME_ZONE||Intl.DateTimeFormat().resolvedOptions().timeZone;try{new Intl.DateTimeFormat("en",{timeZone:zone});}catch{throw Error("NEXUS_TIME_ZONE 无效");}return {token:env.NOTION_API_KEY,projectsId:uuid(env.NOTION_PROJECTS_DATA_SOURCE_ID),dailyId:env.NOTION_DAILY_PLAN_DATA_SOURCE_ID?uuid(env.NOTION_DAILY_PLAN_DATA_SOURCE_ID):null,zone,map:{projects:{...defaults.projects,...map.projects},milestones:{...defaults.milestones,...map.milestones},daily:{...defaults.daily,...map.daily},milestoneSources:map.milestoneSources||{}}};}
const rich=a=>Array.isArray(a)?a.map(x=>x.plain_text??x.text?.content??"").join(""):"";
export function property(page,name){const p=page.properties?.[name];if(!p)return null;const v=p[p.type];switch(p.type){case"title":case"rich_text":return rich(v);case"select":case"status":return v?.name??null;case"number":case"checkbox":return v??null;case"date":return v?[v.start,v.end].filter(Boolean).join(" / "):null;case"people":return v?.map(x=>x.name||x.id).join("、")||null;case"place":return v?.name||v?.address||null;case"relation":return v?.map(x=>x.id)||[];default:return typeof v==="string"?v:null;}}
const actionMap={"等我行动":"self","等待他人":"external","双方并行":"parallel","暂无需行动":"inactive","待确认":"unknown"};
export const milestoneMap={"已完成":"done","当前任务":"current","进行中":"in_progress","未开始":"todo"};
export function normalizeProject(page,map=defaults.projects){const get=k=>property(page,map[k]);const p={id:page.id,url:page.url??null,name:get("name")||"未命名项目",status:get("status")||"待确认",actionStatus:actionMap[get("actionStatus")]||"unknown",priority:get("priority")||"未设定",currentChapter:get("chapter"),currentMilestone:get("currentMilestone"),reportedCounts:{done:get("done"),total:get("total")},overallProgress:get("overallProgress"),chapters:[],currentChapterId:null,warnings:[]};for(const k of ["basis","completed","blocker","waitingFor","nextAction","date","owner","syncedAt","source","location"])p[k]=get(k);return p;}
const blockText=b=>rich(b[b.type]?.rich_text);
function flatten(blocks){return blocks.flatMap(b=>[b,...flatten(b.children||[])]);}
export function textBody(blocks){return flatten(blocks).filter(b=>!["child_database","child_page","table","table_row"].includes(b.type)).map(b=>{const text=blockText(b);return b.type==="to_do"?(b.to_do.checked?"[x] ":"[ ] ")+text:text;}).filter(Boolean).join("\n");}
function milestoneDetail(blocks){return {...taskDetail(blocks),body:textBody(blocks)};}
const norm=s=>String(s||"").normalize("NFKC").replace(/\s+/g,"").replace(/\(本地\)$/,"");
const chapterPrefix=s=>String(s||"").match(/^\s*(\d+)\b/)?.[1];
export function attachChapters(p,milestones){const groups=new Map();for(const m of milestones){if(!m.chapter){p.warnings.push("有未分配章节的里程碑");continue;}if(!groups.has(m.chapter))groups.set(m.chapter,[]);groups.get(m.chapter).push(m);}
 p.chapters=[...groups].map(([title,ms])=>({id:title,title,status:ms.length&&ms.every(m=>m.status==="done")?"done":"planned",milestones:ms.sort((a,b)=>(a.order??Infinity)-(b.order??Infinity))}));p.chapters.sort((a,b)=>a.title.localeCompare(b.title,"zh",{numeric:true}));
 let matches=p.chapters.filter(c=>norm(c.title)===norm(p.currentChapter));if(!matches.length&&chapterPrefix(p.currentChapter))matches=p.chapters.filter(c=>chapterPrefix(c.title)===chapterPrefix(p.currentChapter));
 if(p.currentChapter&&matches.length===1){const c=matches[0];p.currentChapterId=c.id;c.status="active";const counts=p.reportedCounts;if(Number.isInteger(counts.total)&&counts.total!==c.milestones.length||Number.isInteger(counts.done)&&counts.done!==c.milestones.filter(m=>m.status==="done").length)p.warnings.push("Notion 章节计数与任务记录不一致，显示任务记录计算的进度");}
 else if(p.currentChapter){const c={id:"reported:"+p.currentChapter,title:p.currentChapter,status:"active",milestones:[],reportedCounts:matches.length?null:p.reportedCounts};p.chapters.push(c);p.currentChapterId=c.id;if(matches.length>1)p.warnings.push("当前章节匹配有歧义，未推算进度");else p.warnings.push("当前章节未读取到对应任务，只有 Notion 计数时展示计数");}
 if(p.currentChapter&&!p.chapters.some(c=>c.status==="planned"))p.chapters.push({id:"future",title:"后续章节待定义",status:"locked",milestones:[]});return p;}
export function parseSchedule(blocks,projects){const rows=[];const normalize=x=>String(x).replace(/\s+/g,"").toLowerCase();for(const table of flatten(blocks).filter(b=>b.type==="table")){const cells=(table.children||[]).filter(b=>b.type==="table_row").map(b=>b.table_row.cells.map(rich));if(!cells.length)continue;const h=cells[0].map(normalize);const aliases=[["开始时间","开始","start"],["结束时间","结束","end"],["项目","project"],["任务","task"],["优先级","priority"],["预期产出","产出","outcome"]];const idx=aliases.map(a=>h.findIndex(x=>a.includes(x)));if(idx.slice(0,4).some(i=>i<0))continue;for(const line of cells.slice(1)){const [start,end,project,task,priority,outcome]=idx.map(i=>i<0?"":line[i]||"");if(!start||!end||!task)continue;const match=projects.filter(p=>p.name===project);rows.push({start,end,project,task,priority,outcome,projectId:match.length===1?match[0].id:null});}}
return rows;}
function localDate(zone){const parts=new Intl.DateTimeFormat("en-CA",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());const v=k=>parts.find(p=>p.type===k)?.value;return v("year")+"-"+v("month")+"-"+v("day");}
export function createNotionProvider(config,{fetchImpl=fetch,delay=350}={}){
 let last=0,pending=null,fullPending=null,cache=null,cacheTime=0;
 const metadata=new Map();
 async function describe(path){
  const hit=metadata.get(path);
  if(hit&&Date.now()-hit.at<600000)return hit.data;
  const data=await request(path);
  metadata.set(path,{data,at:Date.now()});
  return data;
 }
 async function request(path,body){for(let i=0;i<4;i++){const wait=Math.max(0,last+delay-Date.now());if(wait)await sleep(wait);last=Date.now();let r;try{r=await fetchImpl("https://api.notion.com/v1/"+path,{method:body===undefined?"GET":"POST",headers:{Authorization:"Bearer "+config.token,"Notion-Version":apiVersion,"Content-Type":"application/json"},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(20000),redirect:"error"});}catch{throw Error("Notion 网络请求失败或超时");}if(r.status===429&&i<3){await sleep(Math.min(30000,Math.max(1000,Number(r.headers.get("retry-after")||1)*1000)));continue;}if(!r.ok)throw Error("Notion API "+r.status+"：请检查密钥、数据源 ID、字段映射及连接权限");return r.json();}throw Error("Notion 请求次数受限");}
 async function pages(path,body){const rows=[];let cursor=null;do{const param=cursor?{start_cursor:cursor}:{};const r=body===undefined?await request(path+"?"+new URLSearchParams({page_size:"100",...param})):await request(path,{...body,page_size:100,...param});rows.push(...(r.results||[]));cursor=r.has_more?r.next_cursor:null;}while(cursor);return rows;}
 const query=(id,body={})=>pages("data_sources/"+uuid(id)+"/query",body);
 const blockCache=new Map();
 async function blocks(id,depth=0){const result=await pages("blocks/"+uuid(id)+"/children");if(depth<5)for(const b of result)if(b.has_children&&!["child_database","child_page","link_to_page"].includes(b.type))b.children=await blocks(b.id,depth+1);return result;}
 async function pageBlocks(page){const old=blockCache.get(page.id);if(old&&page.last_edited_time&&old.edited===page.last_edited_time&&Date.now()-old.at<1800000)return old.blocks;const b=await blocks(page.id);blockCache.set(page.id,{edited:page.last_edited_time,at:Date.now(),blocks:b});return b;}
 const map=config.map;
 async function sourceIds(page,body){const explicit=Object.entries(map.milestoneSources).find(([id])=>uuid(id)===uuid(page.id))?.[1];if(explicit)return Array.isArray(explicit)?explicit:[explicit];const ids=[];for(const b of flatten(body).filter(b=>b.type==="child_database")){const db=await describe("databases/"+uuid(b.id));for(const ds of db.data_sources||[]){const schema=await describe("data_sources/"+uuid(ds.id));if(schema.properties?.[map.milestones.title]?.type==="title"&&schema.properties?.[map.milestones.chapter]&&schema.properties?.[map.milestones.status])ids.push(ds.id);}}return ids;}
 async function project(page){const p=normalizeProject(page,map.projects);const milestones=[];try{const body=await pageBlocks(page);p.body=textBody(body);for(const id of await sourceIds(page,body)){for(const m of await query(id)){if(m.object!=="page")continue;const get=k=>property(m,map.milestones[k]);const relation=get("project");if(Array.isArray(relation)&&relation.length&&!relation.some(x=>uuid(x)===uuid(page.id)))continue;const detail={};try{Object.assign(detail,milestoneDetail(await pageBlocks(m)));}catch{p.warnings.push("部分任务正文读取失败，请查看 Notion 原页");}milestones.push({id:m.id,url:m.url??null,title:get("title")||"未命名任务",chapter:get("chapter"),order:get("order"),status:milestoneMap[get("status")]||"unknown",weight:1,next:get("next"),completedAt:get("completedAt"),completedBy:get("completedBy"),...detail});}}}catch(e){p.warnings.push("项目任务读取不完整："+e.message);return attachChapters(p,[]);}return attachChapters(p,milestones);}
 async function daily(projects){const date=localDate(config.zone);const empty={title:"今日计划",date,focus:"",basis:"",updatedAt:null,url:null,entries:[]};if(!config.dailyId)return {...empty,warning:"尚未配置每日计划数据源"};try{const rows=(await query(config.dailyId,{filter:{property:map.daily.date,date:{equals:date}}})).filter(x=>x.object==="page");if(!rows.length)return {...empty,warning:"Notion 中没有今日计划记录"};rows.sort((a,b)=>String(b.last_edited_time).localeCompare(String(a.last_edited_time)));const page=rows[0],get=k=>property(page,map.daily[k]);const body=await pageBlocks(page),entries=parseSchedule(body,projects);return {...empty,title:get("title")||empty.title,focus:get("focus"),basis:get("basis"),updatedAt:get("updatedAt"),url:page.url,entries,body:textBody(body),warning:rows.length>1?"存在多个今日计划，展示最近编辑的一条":!entries.length?"未找到符合 README 列名的日程表；查看 Notion 原页":null};}catch(e){return {...empty,warning:"每日计划读取失败："+e.message};}}
 async function load(){const schema=await describe("data_sources/"+uuid(config.projectsId));if(schema.properties?.[map.projects.name]?.type!=="title")throw Error("项目标题字段映射不正确");const rows=(await query(config.projectsId)).filter(x=>x.object==="page");const projects=[];for(const p of rows)projects.push(await project(p));return {source:"notion",timeZone:config.zone,updatedAt:new Date().toISOString(),projects,dailyPlan:await daily(projects),warnings:projects.some(p=>p.warnings.length)?["部分项目详情有读取或匹配提示"]:[]};}
 function start(full){
  cache=null;
  if(full){blockCache.clear();metadata.clear();}
  const now=Date.now();
  for(const [id,entry] of blockCache)if(now-entry.at>=1800000)blockCache.delete(id);
  for(const [id,entry] of metadata)if(now-entry.at>=600000)metadata.delete(id);
  pending=load().then(s=>{cache=s;cacheTime=Date.now();return s;})
   .finally(()=>{pending=null;});
  return pending;
 }
 return {async getSnapshot({force=false,full=false}={}){
  if(fullPending)return fullPending;
  if(full){
   // A full refresh arriving during a normal read must still bypass both caches.
   const run=()=>start(true);
   fullPending=(pending?pending.then(run,run):run()).finally(()=>{fullPending=null;});
   return fullPending;
  }
  if(pending)return pending;
  if(!force&&cache&&Date.now()-cacheTime<15000)return cache;
  return start(false);
 }};
}
