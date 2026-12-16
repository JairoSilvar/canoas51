// Vértice Canoas v8.2: common axle conventions: +Z forward, +X axle, +Y up.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function steeringTarget(input,speed,wheelbase,limit=.53,lateralG=9.4){
 const s=Math.abs(speed), cap=Math.min(limit,Math.atan(lateralG*wheelbase/Math.max(3,s)**2));
 return -clamp(input,-1,1)*cap;
}
export function ackermann(center,x,track,wheelbase){
 if(Math.abs(center)<1e-5||track<.1)return center;
 const radius=wheelbase/Math.tan(Math.abs(center));
 const side=Math.sign(center)*Math.sign(x);
 return Math.sign(center)*Math.min(.69,Math.atan(wheelbase/Math.max(.25,radius-side*track*.5)));
}
export function wheelRoll(phase,speed,dt,radius){
 const tau=2*Math.PI;return ((phase+speed*Math.max(0,dt)/Math.max(.1,radius))%tau+tau)%tau;
}
export function cornerSpeed(angle,base,heavy=false){
 const a=Math.abs(angle);if(a<.12)return base;
 return Math.min(base,Math.max(heavy?2.5:3.5,(heavy?8:11)/(1+a*1.45)));
}
export function followSpeed(current,target,dt,heavy=false){
 return current+clamp(target-current,-(heavy?4.6:6.5)*dt,(heavy?1.55:2.9)*dt);
}
export function laneCenter(half,halfVehicle,oneway,lanes,slot=.5){
 const max=Math.max(0,half-halfVehicle-.22);
 if(oneway){const n=Math.max(1,Math.round(lanes||half*2/3.3));const i=Math.min(n-1,Math.max(0,Math.floor(slot*n)));return clamp((i+.5)*2*half/n-half,-max,max)}
 return clamp(half*.49,0,max);
}
