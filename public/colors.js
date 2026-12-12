// Muted, fixed palette shared by both visual themes.
export const cardPalette=[
 ["暖棕","#b59a83"],["沙金","#c2b38d"],["陶土","#b98f81"],["浅玫瑰","#bc98a1"],
 ["莓紫","#a58b9f"],["灰紫","#a49bb9"],["雾蓝","#8f9fac"],["深灰蓝","#8296ae"],
 ["水蓝","#87aeb5"],["灰青","#83a9a2"],["鼠尾草","#97a994"],["橄榄绿","#a4ad83"],
 ["苔绿","#839b82"],["暖灰","#aca49b"],["石板灰","#9296a0"],["浅灰褐","#b7aaa0"]
];
const defaults={高:"#b59a83",中:"#8f9fac",低:"#97a994"};
export function defaultCardColor(priority){return defaults[priority]||"#9296a0";}
export function presetColor(value){
 if(typeof value!=="string"||!/^#[0-9a-f]{6}$/i.test(value))return null;
 const v=value.toLowerCase();if(cardPalette.some(([,c])=>c===v))return v;
 // Migrate old free-form overrides to the closest preset in RGB space.
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),a=rgb(v);
 const d=h=>rgb(h).reduce((sum,x,i)=>sum+(x-a[i])**2,0);
 return cardPalette.reduce((best,[,c])=>d(c)<d(best)?c:best,cardPalette[0][1]);
}
