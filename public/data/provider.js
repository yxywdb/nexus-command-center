import {demo} from "./demo.js";
export class DemoProvider{async getSnapshot(){return structuredClone(demo);}}
export class HttpProvider{
 constructor(endpoint="/api/dashboard"){this.endpoint=endpoint;}
 async getSnapshot({force=false,full=false}={}){const url=new URL(this.endpoint,window.location.href);if(force||full)url.searchParams.set("refresh",full?"full":"1");const r=await fetch(url,{cache:"no-store",credentials:"same-origin"});if(!r.ok){const error=await r.json().catch(()=>({}));throw Error(error.error||"数据读取失败："+r.status);}const s=await r.json();if(!Array.isArray(s.projects)||!s.dailyPlan||!Array.isArray(s.dailyPlan.entries))throw Error("无效的数据结构");return s;}
}
