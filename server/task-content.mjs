// Keep native Notion block structure and annotations, never return executable HTML.
const types=new Set(["paragraph","heading_1","heading_2","heading_3","bulleted_list_item","numbered_list_item","to_do","quote","callout","code","toggle","divider","table","table_row"]);
const spans=a=>(Array.isArray(a)?a:[]).map(x=>({text:String(x.plain_text??x.text?.content??""),bold:!!x.annotations?.bold,italic:!!x.annotations?.italic,underline:!!x.annotations?.underline,strike:!!x.annotations?.strikethrough,code:!!x.annotations?.code,href:x.href??x.text?.link?.url??null}));
export function normalizeTaskBlocks(blocks){return (blocks||[]).filter(b=>types.has(b.type)).map(b=>({type:b.type,runs:spans(b[b.type]?.rich_text),...(b.type==="to_do"?{checked:!!b.to_do?.checked}:{}),...(b.type==="table_row"?{cells:(b.table_row?.cells||[]).map(spans)}:{}),children:normalizeTaskBlocks(b.children)}));}
const plain=b=>b.runs.map(r=>r.text).join("");
const sectionKey=t=>{const x=t.trim().replace(/^[#\s]+/,"").replace(/[：:]$/,"").toLowerCase();if(/^(任务目标|目标|quest objective|objective)(\s*[·（(].*)?$/.test(x))return "objective";if(/^(行动步骤|任务步骤|具体行动|步骤|objectives)(\s*[·（(].*)?$/.test(x))return "steps";if(/^(前置依赖|依赖|解锁条件|requirements)(\s*[·（(].*)?$/.test(x))return "dependency";if(/^(验收标准|验收条件|完成条件|completion criteria)(\s*[·（(].*)?$/.test(x))return "acceptance";if(/^(已有证据及边界|已有完成证据|已有证据|完成证据|完成依据|任务记录|quest history)(\s*[·（(].*)?$/.test(x))return "evidence";return null;};
export function taskDetail(blocks){
 const bodyBlocks=normalizeTaskBlocks(blocks),sections={objective:[],steps:[],dependency:[],acceptance:[],evidence:[]};let section=null;
 for(const b of bodyBlocks){const t=plain(b),key=sectionKey(t);
  if(b.type.startsWith("heading_")||key){section=key;continue;}
  const inline=t.match(/^(任务目标|目标|行动步骤|前置依赖|依赖|验收标准|验收条件|完成条件|完成证据|完成依据|任务记录)[：:]\s*(.*)$/s);
  if(inline){section=sectionKey(inline[1]);if(section&&inline[2])sections[section].push({...b,runs:[{text:inline[2]}]});continue;}
  if(section)sections[section].push(b);
 }
 const flatten=bs=>bs.flatMap(b=>[b,...flatten(b.children||[])]);
 const summary=k=>flatten(sections[k]).map(plain).filter(Boolean).join("\n");
 return {bodyBlocks,sections,objective:summary("objective"),steps:flatten(sections.steps).map(plain).filter(Boolean),dependency:summary("dependency"),acceptance:summary("acceptance"),evidence:summary("evidence")};
}
