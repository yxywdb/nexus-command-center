// Local, editable phrase bank. No AI calls, Notion writes, or third-party tracking.
export const phrases={
 milestone:{
 en:["Excellent!","Nicely done!","Good job!","Look at you go!","A little victory!","Beautiful work!","Well played!","That's progress!","One step closer!","You made it happen!","Bravo!","Solid work!","A win worth keeping!","Way to go!","Lovely progress!","Mission accomplished!","Another piece in place!","That counts!","Nice going!","Take the win!","Wonderful!","You did it!","Splendid!","A real step forward!"],
 zh:["漂亮！","做得好！","又前进了一步！","这一关，拿下！","小小的胜利！","值得肯定！","稳稳地向前！","很不错！","又完成一件事！","这一刻值得庆祝！","干得漂亮！","又一块拼图归位！","有进展了！","好样的！","这一小步很实在！","给自己一点掌声！","任务完成！","进展已确认！","成果到手！","值得记上一笔！"],
 notes:["「{task}」已经完成，记得给自己一点肯定。","{project} 有了新的实质进展。","这一项工作有了清楚的结果。","今天又多了一件已经完成的事。","可以放心把这一项从待办中划掉了。","忙碌之中，这份成果值得被看见。","一个真实的小目标已经达成。","不必一下子完成全部，这一步就有价值。","你为这件事付出的努力有了结果。","先享受这一刻，再决定下一步。","这个成果属于你。","{task}，完成记录已经留下。","又一个目标从计划变成了成果。","不用等到整个项目结束，今天也值得庆祝。","多做成一件事，也多了一点确定性。","让这份进展停留片刻。","这一项任务已经有了答案。","把注意力放在刚刚完成的事情上。","已经走过的路不会消失。","这一步是实际发生的进展。"]},
 multiple:{
 en:["Double win!","Look at those wins!","What a productive stretch!","A whole bundle of wins!","Several steps forward!","A round of applause!","Progress in motion!","Collect those wins!","A lovely little streak of results!","More than one thing done!","A handful of victories!","That's a lot of progress!"],
 zh:["收获满满！","好几件事都完成了！","一串小小的胜利！","成果集合！","这一轮推进很实在！","值得好好庆祝！","多项任务完成！","进展正在累积！","又走了好几步！","这一波成果不错！","忙碌有了结果！","掌声送给这一刻！"],
 notes:["这次确认了 {count} 项任务完成。","不需要同时解决所有事情，已经完成的这 {count} 项就值得记录。","{project} 的多项工作已经落地。","这轮同步里有 {count} 个明确成果。","先看看已经做完的事情，再看剩下的计划。","每一项都是真实进展，合起来也很可观。","这些成果可以被一件一件地记住。","这次更新带来了好几份确定性。","不用急着开启下一轮，先确认刚完成的成果。","做过的事情都有了位置。"]},
 chapter:{
 en:["Chapter cleared!","A chapter complete!","Milestone unlocked!","A big moment!","Look how far you've come!","A stage well earned!","Take a bow!","This chapter is yours!","A whole chapter in the books!","Onward, when you're ready!","A remarkable step!","What a lovely finish!","Stage complete!","A moment to remember!","Full circle!","Chapter complete!"],
 zh:["章节通关！","一个阶段圆满完成！","里程碑达成！","这一章，完成！","值得纪念的时刻！","走到了这一站！","这一程有了结果！","阶段性胜利！","整章完成！","值得停下来庆祝！","这一段旅程收官！","收好这份成果！","阶段目标达成！","新篇章，等你准备好！","这一章属于你！","给这一段努力一个句号！"],
 notes:["「{chapter}」的全部已定义里程碑都已完成。","{project} 完成了一个完整阶段。","回头看看，这一章已经有了完整的结果。","下一章可以等你准备好再开始。","这份阶段性成果值得留下一笔。","从第一步到最后一步，这一章终于完成了。","不必马上开始新的任务，先享受这次完成。","这一段旅程已经有了清楚的终点。","阶段结束了，成果仍然保留。","这一章的每一个小目标都已落实。","现在可以从容地决定接下来做什么。","今天可以为这个阶段画上一个句号。"]},
 unblocked:{
 en:["Moving again!","A door opened!","The way is clear!","Back in motion!","A path forward!","Good news!","A little breakthrough!","Room to move!","One less roadblock!","Ready when you are!","A welcome turn!","Forward from here!"],
 zh:["可以继续推进了！","道路重新打开！","一个卡点解除了！","好消息！","又有了行动空间！","新的机会来了！","事情有了转机！","障碍少了一个！","可以从这里继续！","下一步清楚了！","等待有了结果！","重新出发！"],
 notes:["{project} 已从等待他人切换为可以自己行动。","此前的外部等待状态已经变化，现在有可执行的下一步。","这次不必把等待算作完成任务，但行动空间确实增加了。","可以按自己的节奏继续下一步。","一项外部依赖不再阻塞当前行动。","先确认新的下一步，再安排时间。","这个变化也值得被记录。","现在的计划比之前更清楚了一些。"]}};
export function pickPhrase(kind,context={},recent=[],random=Math.random,language="mixed"){
 const bank=phrases[kind]||phrases.milestone;
 const titles=language==="en"?bank.en:language==="zh"?bank.zh:[...bank.en,...bank.zh];
 const choose=(items,prefix)=>{const available=items.filter(x=>!recent.includes(prefix+x));const pool=available.length?available:items;return pool[Math.floor(random()*pool.length)];};
 const title=choose(titles,"t:"),template=choose(bank.notes,"n:");
 const note=template.replace(/\{(task|project|chapter|count)\}/g,(_,key)=>String(context[key]??""));
 return {title,note,keys:["t:"+title,"n:"+template]};
}
