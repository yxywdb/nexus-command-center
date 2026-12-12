// Original short ascending victory flourish, synthesized locally.
export const victoryNotes=[
 {frequency:587.33,at:0,duration:.12,volume:.052,type:"triangle"},
 {frequency:739.99,at:.085,duration:.12,volume:.052,type:"triangle"},
 {frequency:880,at:.17,duration:.14,volume:.055,type:"triangle"},
 {frequency:1174.66,at:.255,duration:.30,volume:.058,type:"triangle"},
 {frequency:587.33,at:.255,duration:.30,volume:.021,type:"sine"},
 {frequency:739.99,at:.255,duration:.30,volume:.019,type:"sine"},
 {frequency:880,at:.255,duration:.30,volume:.019,type:"sine"}
];
export function victoryChime(audio){
 if(!audio||audio.state!=="running")return false;
 try{const now=audio.currentTime+.008;
 for(const n of victoryNotes){const osc=audio.createOscillator(),gain=audio.createGain(),start=now+n.at,end=start+n.duration;
 osc.type=n.type;osc.frequency.value=n.frequency;
 gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(n.volume,start+.012);gain.gain.exponentialRampToValueAtTime(.001,end);
 osc.connect(gain).connect(audio.destination);osc.onended=()=>{osc.disconnect();gain.disconnect();};osc.start(start);osc.stop(end+.01);}
 return true;}catch{return false;}
}
