// Vértice 8.4: speed-sensitive, responsive simcade. SI units; fixed step.
import {steeringTarget} from './vehicle-rig.mjs';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const HANDLING={
 arcade:{brake:19.5,lat:22.5,angle:.72,steer:28,yaw:24,grip:2.3,throttle:.89,drag:1.05},
 balanced:{brake:15.9,lat:17.5,angle:.65,steer:24,yaw:20,grip:1.9,throttle:.77,drag:1},
 sim:{brake:11.5,lat:10.6,angle:.55,steer:16,yaw:13,grip:1.25,throttle:.60,drag:.85}
};
export function steeringInput(current,target,dt,analog=false){const rate=analog?30:42;return current+clamp(target-current,-rate*dt,rate*dt)}
export function driveStep84({fs,ls,yaw,steer,gas,brake,hand,autoBrake,nitro,racing,dt,maxv,acc,grip,turn,wheelbase,slope=0,mode='balanced',tune,reverse=false,steering=0}){
 const H=HANDLING[mode]||HANDLING.balanced,initial=Math.abs(fs),wb=Math.max(2,wheelbase);
 const vmax=maxv*tune.max*(nitro?1.20:1),b=clamp(brake||0,0,1),g=clamp(gas||0,0,1),braking=racing&&(b>.001||autoBrake);
 const drifting=racing&&initial>10&&!!hand&&!braking;
 if(racing&&g>0&&!braking){if(fs<0)fs=Math.min(0,fs+H.brake*.85*g*dt);else fs+=acc*H.throttle*tune.acc*(nitro?1.45:1)*g*Math.max(.04,1-fs/vmax)*dt*(initial<12?1.16:1)}
 if(braking){const rate=(autoBrake?H.brake*1.12:H.brake*b)*clamp(tune.brake,.58,1.25);
  if(fs>0){fs=Math.max(0,fs-rate*dt);if(fs<.15)fs=0}else if(b&&!autoBrake&&reverse)fs=Math.max(-8,fs-b*5.4*dt);else fs=Math.min(0,fs+rate*dt);ls*=Math.exp(-dt*(8+9*b))}
 if((!g&&!braking)||!racing){const resistance=(.66+.022*initial+.00058*initial*initial)*dt*H.drag;fs=Math.sign(fs)*Math.max(0,Math.abs(fs)-resistance)}
 if(racing&&!braking&&Math.abs(fs)>.15)fs+=clamp(slope,-.22,.22)*(-9.81)*dt;
 if(Math.abs(fs)<.04&&!g&&!reverse)fs=0;
 if(fs>vmax)fs=Math.max(vmax,fs-(fs-vmax)*3.2*dt);
 if(racing&&hand&&initial>2)fs*=Math.exp(-dt*(drifting?.7:2.8));
 const v=Math.abs(fs),aMax=H.lat*clamp(tune.grip,.60,1.3),angle=Math.min(.75,H.angle*turn/2.15*tune.turn);
 const s=clamp(steer,-1,1),shaped=Math.sign(s)*(.72*Math.abs(s)+.28*Math.abs(s)**2),target=steeringTarget(shaped,v,wb,angle,aMax);
 steering+=(target-steering)*(1-Math.exp(-dt*(Math.abs(shaped)<.01?H.steer*1.3:H.steer)));
 const desired=fs*Math.tan(steering)/wb*(drifting?1.18:1);yaw+=(desired-yaw)*(1-Math.exp(-dt*(drifting?10:H.yaw)));
 if(v<.08&&!reverse)yaw*=Math.exp(-dt*30);
 const delta=yaw*dt,cs=Math.cos(delta),sn=Math.sin(delta);
 let nf=fs*cs+ls*sn,nl=ls*cs-fs*sn;nl*=Math.exp(-(drifting?2.15:Math.max(6,grip*H.grip*tune.grip)+(braking?8:0))*dt);
 if(braking&&!reverse&&Math.abs(fs)<.05){nf=0;if(Math.abs(nl)<.12)nl=0}
 if(Math.abs(nf)<.015&&Math.abs(nl)<.015&&!g&&!reverse){nf=0;nl=0}
 return {fs:nf,ls:nl,yaw,delta,steering,drifting,slip:Math.abs(nl)/Math.max(7,Math.abs(nf))*3}
}
