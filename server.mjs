import {createServer} from "node:http";
import {readFile,realpath} from "node:fs/promises";
import {resolve,sep,extname} from "node:path";
import {fileURLToPath} from "node:url";
import {createNotionProvider,readConfig} from "./server/notion.mjs";
import {DemoProvider} from "./public/data/provider.js";
const tutorial=process.argv.includes("--tutorial");
if(!tutorial)try{process.loadEnvFile();}catch(e){if(e.code!=="ENOENT")throw e;}
const mode=tutorial?"demo":process.env.NEXUS_MODE||"demo";
if(!["demo","notion"].includes(mode))throw Error("NEXUS_MODE must be demo or notion");
let provider,configError;
if(tutorial){
 const {tutorialSnapshot}=await import("./server/tutorial.mjs");
 provider={getSnapshot:tutorialSnapshot};
}else{
 try{provider=mode==="notion"?createNotionProvider(await readConfig(process.env)):new DemoProvider();}catch(e){configError=e.message;}
}
const root=await realpath(fileURLToPath(new URL("./public/",import.meta.url)));
const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8"};
const port=Number(tutorial?4185:process.env.NEXUS_PORT||4173);
if(!Number.isInteger(port)||port<1||port>65535)throw Error("Invalid NEXUS_PORT");
createServer(async(req,res)=>{
 res.setHeader("X-Content-Type-Options","nosniff");
 res.setHeader("Cache-Control","no-store");
 res.setHeader("Content-Security-Policy","default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://formspree.io; form-action 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'");
 try{
 if(!["GET","HEAD"].includes(req.method)){res.writeHead(405).end();return;}
 const url=new URL(req.url,"http://127.0.0.1");
 if(!["127.0.0.1:"+port,"localhost:"+port,"127.0.0.1","localhost"].includes(req.headers.host)){res.writeHead(403).end();return;}
 if(url.pathname==="/api/dashboard"){
  res.setHeader("Content-Type","application/json; charset=utf-8");
  try{if(configError)throw Error(configError);const data=await provider.getSnapshot({force:url.searchParams.get("refresh")==="1",full:url.searchParams.get("refresh")==="full"});res.writeHead(200).end(req.method==="HEAD"?undefined:JSON.stringify(data));}catch(e){res.writeHead(502).end(JSON.stringify({error:e.message}));}return;
 }
 const candidate=resolve(root,"."+decodeURIComponent(url.pathname==="/"?"/index.html":url.pathname));
 if(!candidate.startsWith(root+sep)||!types[extname(candidate)]){res.writeHead(404).end();return;}
 const path=await realpath(candidate);
 if(!path.startsWith(root+sep)){res.writeHead(404).end();return;}
 const body=await readFile(path);
 res.writeHead(200,{"Content-Type":types[extname(path)]});res.end(req.method==="HEAD"?undefined:body);
 }catch{res.writeHead(404).end("Not found");}
}).listen(port,"127.0.0.1",()=>console.log("Nexus: http://127.0.0.1:"+port));
