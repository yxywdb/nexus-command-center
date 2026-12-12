// Entirely fictional data. No personal workspace identifiers.
const milestone=(id,title,status,objective,steps,acceptance,dependency="",evidence="")=>({id,title,status,weight:1,objective,steps,acceptance,dependency,evidence,next:steps[0]??"",url:null});
const chapter=(id,title,status,milestones)=>({id,title,status,milestones});
const common={owner:"示例用户",location:"未指定",overallProgress:null,syncedAt:"示例记录 · 09:00",source:"虚构测试数据",url:null};
export const demo={source:"demo",updatedAt:"示例快照",projects:[
 {...common,id:"atlas",name:"Atlas · 原型开发",status:"进行中",actionStatus:"self",priority:"高",date:"未设定",currentChapterId:"a1",nextAction:"完成可交互原型",waitingFor:"无",blocker:"尚未完成原型验证",completed:"需求梳理；基础工程",basis:"当前章节 2/5，五个等权里程碑；全局范围未确定。",chapters:[
 chapter("a0","00 · 需求探索","done",[milestone("0","确定初步方向","done","定义问题",["整理目标"],"形成方向记录","","示例验收记录")]),
 chapter("a1","01 · 最小原型","active",[
 milestone("1","确定需求","done","确认原型边界",["记录目标","列出验收条件"],"需求文档确认","","示例需求记录"),
 milestone("2","搭建工程","done","建立可运行基础",["初始化工程"],"基础工程运行","M01","示例运行记录"),
 milestone("3","完成可交互原型","current","制作可用的主要流程",["完成核心页面","连接虚构数据","验证点击交互","检查手机布局","用键盘走通流程"],"核心操作可完整演示","M02"),
 milestone("4","验证异常情况","todo","验证边界",["测试空数据","检查错误反馈"],"通过边界测试","M03"),
 milestone("5","阶段复盘","todo","确定下一步",["总结结果","确定新章节目标"],"形成复盘记录","M04")]),
 chapter("a2","02 · 后续方向待定","locked",[])]},
 {...common,id:"orchard",name:"Orchard · 合作报告",status:"进行中",actionStatus:"external",priority:"中",date:"未设定",currentChapterId:"o1",nextAction:"收到审阅意见后修订",waitingFor:"合作者提供报告审阅意见",blocker:"反馈尚未返回",completed:"初稿与内部检查",basis:"当前章节 2/3，未收到外部反馈。",chapters:[chapter("o1","01 · 审阅与修订","active",[
 milestone("1","完成初稿","done","形成报告",["撰写初稿"],"初稿完成","","示例记录"),milestone("2","内部检查","done","核对内容",["自查"],"检查完成","M01","示例记录"),milestone("3","处理反馈","todo","修订报告",["收到意见后逐项处理"],"反馈闭环","等待合作者")])]},
 {...common,id:"harbor",name:"Harbor · 资料整理",status:"进行中",actionStatus:"parallel",priority:"中",date:"未设定",currentChapterId:"h1",nextAction:"整理已有资料",waitingFor:"外部补充资料",blocker:"部分资料缺失",completed:"资料目录",basis:"当前章节 1/3。",chapters:[chapter("h1","01 · 信息收集","active",[milestone("1","建立目录","done","形成索引",["建立目录"],"可检索","","示例记录"),milestone("2","整理已有资料","current","减少后续整理量",["分类","标记缺项"],"形成资料清单","M01"),milestone("3","补全缺项","todo","补充信息",["处理外部回复"],"必要资料齐全","外部回复")])]},
 {...common,id:"willow",name:"Willow · 学习计划",status:"规划",actionStatus:"unknown",priority:"低",date:"未设定",currentChapterId:null,nextAction:"确认首个学习目标",waitingFor:"未确认",blocker:"尚未定义章节",completed:"暂无",basis:"范围未确定，进度留空。",chapters:[]}
],dailyPlan:{title:"示例每日计划",date:"示例日期",focus:"推进可执行任务，保留跟进与休息时间",basis:"虚构计划，不代表真实日程。",updatedAt:"示例记录",url:null,entries:[
 {start:"09:00",end:"10:30",projectId:"atlas",project:"Atlas",task:"原型开发",priority:"高",outcome:"可交互核心页面"},
 {start:"10:30",end:"10:45",projectId:null,project:"休息",task:"缓冲",priority:"",outcome:"恢复注意力"},
 {start:"11:00",end:"11:30",projectId:"orchard",project:"Orchard",task:"检查审阅反馈",priority:"中",outcome:"确认是否收到回复"},
 {start:"14:00",end:"15:00",projectId:"harbor",project:"Harbor",task:"整理现有资料",priority:"中",outcome:"资料清单与缺项"}
]}};

// Extra synthetic projects for dashboard density and filtering tests.
for(const [i,name,status,actionStatus,priority] of [[1,"Birch · 方案设计","进行中","self","高"],[2,"Cedar · 实验准备","规划","self","高"],[3,"Dune · 数据核查","进行中","parallel","中"],[4,"Elm · 知识整理","进行中","self","低"],[5,"Fern · 界面探索","规划","unknown","中"],[6,"Grove · 文档审阅","进行中","external","高"],[7,"Iris · 阶段复盘","已暂停","inactive","低"],[8,"Juniper · 学习记录","进行中","self","中"]]){
 const id="demo-"+i,cid=id+"-c1",done=i%3;
 const ms=["明确目标","准备材料","执行验证","记录结果"].map((title,j)=>milestone(String(j+1),title,j<done?"done":j===done&&["self","parallel"].includes(actionStatus)?"current":"todo",title,[title],"有可核实记录",j?"上一任务":"",""));
 demo.projects.push({...common,id,name,status,actionStatus,priority,date:"未设定",currentChapterId:cid,nextAction:actionStatus==="external"?"等待外部审阅":actionStatus==="inactive"?"暂不推进":ms[done].title,waitingFor:["parallel","external"].includes(actionStatus)?"示例外部回复":"无",blocker:"示例",completed:"虚构阶段记录",basis:"等权示例里程碑。",chapters:[chapter(cid,"01 · 初始阶段","active",ms)]});
}
