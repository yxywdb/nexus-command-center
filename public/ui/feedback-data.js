export const categories=Object.freeze({feature:"想要添加的功能",suggestion:"感想/建议",bug:"故障"});
export function feedbackEndpoint(id){
 return typeof id==="string"&&/^[a-zA-Z0-9]{6,64}$/.test(id)?`https://formspree.io/f/${id}`:null;
}
export function feedbackPayload({category,message,contact="",trap=""}={}){
 if(!Object.hasOwn(categories,category)||typeof message!=="string"||typeof contact!=="string"||typeof trap!=="string")throw Error("请检查反馈内容。");
 message=message.trim();contact=contact.trim();
 if(!message||message.length>2000||contact.length>200)throw Error("请填写 1–2000 字的反馈，联系方式不超过 200 字。");
 return {subject:"Nexus · "+categories[category],category:categories[category],message,contact,_gotcha:trap,version:"V0.1.6"};
}
export async function submitFeedback(id,values,{request=fetch,signal}={}){
 const url=feedbackEndpoint(id);if(!url)throw Error("反馈发送尚未开通。");
 const body=feedbackPayload(values);if(body._gotcha)throw Error("无法提交，请检查表单。");
 let res;
 try{res=await request(url,{method:"POST",headers:{"Accept":"application/json","Content-Type":"application/json"},body:JSON.stringify(body),credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",signal});}
 catch{throw Error("暂时无法连接反馈服务，内容已保留。请稍后重试。");}
 if(res.status===429)throw Error("提交过于频繁或服务额度已满，请稍后再试。");
 if(!res.ok)throw Error("反馈服务未接受此次提交，内容已保留。");
 let result;try{result=await res.json();}catch{throw Error("未收到明确的提交结果，请稍后确认。");}
 if(result?.ok!==true&&result?.success!==true)throw Error("未收到明确的提交结果，请稍后确认。");
 return true;
}
