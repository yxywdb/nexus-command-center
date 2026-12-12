import {createServer} from "node:http";
import {readFile,realpath} from "node:fs/promises";
import {resolve,sep,extname} from "node:path";
import {fileURLToPath} from "node:url";
const root=await realpath(fileURLToPath(new URL("./public/",import.meta.url)));
const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8"};
const port=Number(process.env.NEXUS_PORT||4173);
if(!Number.isInteger(port)||port<1||port>65535)throw Error("Invalid NEXUS_PORT");
createServer(async(req,res)=>{
 res.setHeader("X-Content-Type-Options","nosniff");
 res.setHeader("Cache-Control","no-store");
 res.setHeader("Content-Security-Policy","default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'");
 try{
 if(!["GET","HEAD"].includes(req.method)){res.writeHead(405).end();return;}
 const url=new URL(req.url,"http://127.0.0.1");
 const candidate=resolve(root,"."+decodeURIComponent(url.pathname==="/"?"/index.html":url.pathname));
 if(!candidate.startsWith(root+sep)||!types[extname(candidate)]){res.writeHead(404).end();return;}
 const path=await realpath(candidate);
 if(!path.startsWith(root+sep)){res.writeHead(404).end();return;}
 const body=await readFile(path);
 res.writeHead(200,{"Content-Type":types[extname(path)]});res.end(req.method==="HEAD"?undefined:body);
 }catch{res.writeHead(404).end("Not found");}
}).listen(port,"127.0.0.1",()=>console.log("Nexus: http://127.0.0.1:"+port));
