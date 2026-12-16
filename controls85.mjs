// Conventional keyboard / controller pedal arbitration, independent of render frame rate.
export function pedalIntent({forward=0,back=0,service=0,automatic=0}={}){
 const brake=Math.max(back,service),gas=brake>.01?0:Math.max(forward,automatic);
 return {gas,brake,reverseReq:back>.15&&forward<.15&&service<.15};
}
export function reverseIntent({speed=0,request=false,brake=0,racing=true,hold=0,dt=0}={}){
 if(!racing||!request||brake<=.15||speed>.12)return {hold:0,reverse:false,gear:speed<-.12?'R':speed>.12?'D':'N'};
 const next=speed<-.12?.12:Math.min(.12,hold+dt);
 return {hold:next,reverse:next>=.12-1e-8,gear:next>=.12-1e-8?'R':'N'};
}
