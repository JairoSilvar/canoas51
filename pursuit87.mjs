// Pure game-state model. Fictional, original arcade subsystem.
export const RESPONSE=[0,1,2,3,4,6];
export const CAPTURE_SECONDS=[0,2.7,2.5,2.25,2.0,1.8];
const tier=h=>Math.min(5,Math.max(1,1+Math.floor(h/20)));
export function newPursuit(){return {level:0,heat:0,speeding:0,last:0,contactCooldown:0,age:0,clear:0,arrest:0,status:'idle',reason:'',sustain:0,peak:0}}
export function offense(w,type){if(w.contactCooldown>0&&type!=='speed')return false;
 const before=w.level;w.heat=Math.min(99,w.heat+(type==='police'?25:type==='collision'?16:19));w.level=tier(w.heat);w.peak=Math.max(w.peak,w.level);
 w.reason=type;w.last=0;w.clear=0;w.status='pursuit';if(!before){w.age=0;w.arrest=0;w.sustain=0}if(type!=='speed')w.contactCooldown=1.4;
 return !before||w.level!==before;
}
export function pursuitStep(w,dt,{active=true,speed=0,limit=60,distance=Infinity,units=0,closeUnits=0,stopped=false}={}){
 if(!active)return null;
 w.contactCooldown=Math.max(0,w.contactCooldown-dt);w.last+=dt;
 let result=null;
 if(speed>limit+17){w.speeding+=dt;if(w.speeding>=2.2&&(!w.level||w.last>9)){w.speeding=0;if(offense(w,'speed'))result='alert'}}else w.speeding=Math.max(0,w.speeding-dt*2);
 if(!w.level)return result;
 w.age+=dt;const lost=w.age>18&&(units===0||distance>165+18*w.level);
 w.clear=lost?w.clear+dt:Math.max(0,w.clear-dt*2.5);w.status=lost?'cooldown':'pursuit';
 if(!lost){w.sustain+=dt;if(w.sustain>=18&&w.level<5){w.sustain=0;w.heat=Math.min(99,w.heat+20);w.level=tier(w.heat);w.peak=Math.max(w.peak,w.level);result='alert'}}else w.sustain=Math.max(0,w.sustain-dt);
 const contained=(stopped&&distance<11&&units>0)||(closeUnits>=2&&speed<24&&distance<7);
 w.arrest=contained?w.arrest+dt:Math.max(0,w.arrest-dt*1.4);
 if(w.arrest>=CAPTURE_SECONDS[w.level]){w.status='caught';return 'caught'}
 if(w.clear>=15+w.level*2){w.status='escaped';return 'escaped'}
 return result;
}
export function unitGoal(level){return RESPONSE[Math.max(0,Math.min(5,level|0))]}
