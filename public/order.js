// Local presentation order. Stable IDs, not Notion record order.
export function orderedProjects(projects,preferred=[]){
 const byId=new Map(projects.map(p=>[p.id,p])),out=[];
 for(const id of preferred){if(byId.has(id)){out.push(byId.get(id));byId.delete(id);}}
 return [...out,...byId.values()];
}
export function moveVisible(fullIds,visibleIds,source,target){
 if(source===target||!visibleIds.includes(source)||!visibleIds.includes(target))return [...fullIds];
 const allowed=new Set(visibleIds),moved=fullIds.filter(id=>allowed.has(id));
 if(!moved.includes(source)||!moved.includes(target))return [...fullIds];
 const from=moved.indexOf(source),to=moved.indexOf(target);
 moved.splice(from,1);moved.splice(to,0,source);
 let i=0;return fullIds.map(id=>allowed.has(id)?moved[i++]:id);
}
export function readOrder(source,storage=globalThis.localStorage){
 try{const a=JSON.parse(storage.getItem("nexus-project-order:"+source));return Array.isArray(a)?[...new Set(a.filter(x=>typeof x==="string"))]:[];}catch{return [];}
}
export function writeOrder(source,ids,storage=globalThis.localStorage){
 try{storage.setItem("nexus-project-order:"+source,JSON.stringify(ids));return true;}catch{return false;}
}
