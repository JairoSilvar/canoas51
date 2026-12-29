// Vértice: Canoas — urban life, original procedural characters and a bounded sidewalk network.
import * as THREE from './vendor/three/build/three.module.js';
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const PED_LIMITS={low:20,mid:40,high:60};
export const PED_RANGE={low:100,mid:145,high:175};
export function pointInPoly(x,z,p){let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside}return inside}
export function segmentDistance(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)}
export function normalAt(points,i){const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz)||1;return [-dz/len,dx/len]}
export function eligibleRoad(r){return !r.b&&!r.mg&&r.c>=1&&r.c<=6&&r.sw>=1.45&&r.w>=2&&r.p?.length>=2}
export function pathOf(points,kind='sidewalk',rid=-1){const cum=[0];for(let i=1;i<points.length;i++)cum.push(cum[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][2]-points[i-1][2]));return {points,cum,len:cum.at(-1),kind,rid}}
export function pathSample(path,d,out={}){d=clamp(d,0,path.len);let lo=0,hi=path.cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(path.cum[m]<=d)lo=m;else hi=m}
 const a=path.points[lo],b=path.points[hi],f=(d-path.cum[lo])/Math.max(.001,path.cum[hi]-path.cum[lo]);out.x=a[0]+(b[0]-a[0])*f;out.y=a[1]+(b[1]-a[1])*f;out.z=a[2]+(b[2]-a[2])*f;out.head=Math.atan2(b[0]-a[0],b[2]-a[2]);return out}
export function sidewalkPaths(roads,accept){const paths=[];
 for(const r of roads){if(!eligibleRoad(r))continue;const P=r.p;for(const side of [-1,1]){
  let run=[];const flush=()=>{if(run.length>=2){const path=pathOf(run,'sidewalk',r._rid);if(path.len>=7)paths.push(path)}run=[]};
  const shift=(p,n)=>[p[0]+side*n[0]*(r.w+Math.min(r.sw-.45,Math.max(.72,r.sw*.52))),p[1]+.15+.065+(8-Math.min(8,r.c))*.009+((r._rid||0)%7)*.002+.018,p[2]+side*n[1]*(r.w+Math.min(r.sw-.45,Math.max(.72,r.sw*.52)))];
  for(let i=0;i<P.length-1;i++){
   const a=P[i],b=P[i+1],n0=normalAt(P,i),n1=normalAt(P,i+1),pa=shift(a,n0),pb=shift(b,n1);
   if(!accept(pa,a,r,side,i)||!accept(pb,b,r,side,i+1)){flush();continue}
   const len=Math.hypot(pb[0]-pa[0],pb[2]-pa[2]);if(len<.25||Math.abs(pb[1]-pa[1])/len>.15){flush();continue}
   const steps=Math.max(1,Math.ceil(len/2));for(let k=0;k<=steps;k++){
    const u=k/steps,q=pa.map((v,j)=>v+(pb[j]-v)*u),center=a.map((v,j)=>v+(b[j]-v)*u);
    if(!accept(q,center,r,side,null)){flush();continue}
    if(run.length&&Math.hypot(q[0]-run.at(-1)[0],q[2]-run.at(-1)[2])>2.8)flush();
    if(!run.length||Math.hypot(q[0]-run.at(-1)[0],q[2]-run.at(-1)[2])>.1)run.push(q);
   }
  }flush();
 }}return paths}
export function approachPoint(segments,x,z,max=550){let best=null;for(const s of segments){if(s.r.b||s.r.c===0||s.r.c>6||s.r.mg)continue;
 const t=clamp(((x-s.a[0])*s.dx+(z-s.a[2])*s.dz)/(s.l*s.l),0,1),px=s.a[0]+s.dx*t,pz=s.a[2]+s.dz*t,d=Math.hypot(x-px,z-pz);
 if(d>max)continue;const score=d+(s.r.c>=5?6:0);if(!best||score<best.score)best={x:px,z:pz,y:s.a[1]+(s.b[1]-s.a[1])*t,d,score,road:s.id};
 }return best}
export function canCheckIn(p,spot){return Math.abs(p.speed)<=2.8&&Math.abs(p.y-spot.y)<2.7&&Math.hypot(p.x-spot.x,p.z-spot.z)<=42}
export function visit(visited,id){const a=Array.isArray(visited)?visited.slice():[];if(a.includes(id))return {visited:a,added:false};a.push(id);return {visited:a,added:true}}
const rand=(a,b)=>a+(b-a)*Math.random(),pick=a=>a[(Math.random()*a.length)|0];
const SHIRTS=['#d7dad8','#172b3d','#3b6d80','#ece4cd','#25494c','#b44941','#d2a54d','#62526f','#5a795d','#969992','#85a0b9'];
const PANTS=['#26333e','#252329','#556573','#aa9f89','#154361','#303e34'];
const SKIN=['#e4ba96','#b57f59','#804f39','#c89368','#edc6a5','#654232','#a06e52'];
const HAIR=['#211a17','#473026','#282527','#99815c','#714d32'];
// 8 mesh batches regardless of population; all characters and animations are original.
export class CityLife {
 constructor(scene,max=52){
  this.max=max;this.honkAt=null;this.honked=0;this.dodges=0;this.people=[];this.avatars=null;this.timer=0;this.anim=0;this.totalSpawn=0;this.yields=0;this.lastAlert=0;
  this.group=new THREE.Group();this.group.name='Urban pedestrians';scene.add(this.group);
  const mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.92});
  const sphere=new THREE.SphereGeometry(1,9,7),capsule=new THREE.CapsuleGeometry(.5,.65,3,7),box=new THREE.BoxGeometry(1,1,1);
  const add=(name,g,n=max)=>{const o=new THREE.InstancedMesh(g,mat,n);o.name=name;o.count=0;o.frustumCulled=false;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);this.group.add(o);return o};
  this.parts={torso:add('Shirts',capsule),hip:add('Hips',capsule),head:add('Heads',sphere),hair:add('Hair',sphere),leg:add('Legs',capsule,max*2),arm:add('Arms',capsule,max*2),shoe:add('Shoes',box,max*2),bag:add('Bags',box,max)};
  this.o=new THREE.Object3D();this.color=new THREE.Color();this.tmp={};this.tmp2={};
 }
 honk(x,z){this.honkAt=[x,z]}
 clear(){this.people.length=0;this.avatars?.clear();for(const m of Object.values(this.parts))m.count=0;this.timer=0}
 tick(dt,player,paths,limit,range,allowSpawn=true){
  this.anim+=dt;this.timer-=dt;this.lastAlert=Math.max(0,this.lastAlert-dt);
  const px=player.pos.x,pz=player.pos.z,py=player.y;
  if(this.timer<=0){this.timer=.55;this.people=this.people.filter(p=>Math.hypot(p.x-px,p.z-pz)<range+35&&Math.abs(p.y-py)<12).slice(0,limit);
   if(allowSpawn&&this.people.length<limit&&paths.length){
    const budget=Math.min(4,limit-this.people.length);
    for(let n=0;n<budget;n++){for(let a=0;a<24;a++){
     const path=pick(paths);if(!path||path.len<7)continue;
     const d=rand(.8,path.len-.8),q=pathSample(path,d,{});const dist=Math.hypot(q.x-px,q.z-pz);if(dist<20||dist>range||Math.abs(q.y-py)>8)continue;
     if(this.people.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<2.1))continue;
     const wait=path.kind==='stop'&&Math.random()<.65;this.people.push({path,d,dir:Math.random()<.5?1:-1,speed:rand(.68,1.35),height:rand(.91,1.1),phase:rand(0,Math.PI*2),shirt:pick(SHIRTS),pants:pick(PANTS),skin:pick(SKIN),hair:pick(HAIR),bag:Math.random()<.24,wait:wait?rand(5,18):0,react:0,gait:0,step:0,x:q.x,y:q.y,z:q.z,head:q.head});this.totalSpawn++;break;
    }}
   }
  }
  const cs=Math.abs(player.speed||0),hk=this.honkAt;this.honkAt=null;
  for(const p of this.people){const q=pathSample(p.path,p.d,this.tmp),dcar=Math.hypot(q.x-px,q.z-pz);p.x=q.x;p.y=q.y;p.z=q.z;p.lat=p.lat||0;p.flee=Math.max(0,(p.flee||0)-dt);
   // v10.15: buzina — quem está perto olha e apressa o passo para longe do carro
   if(hk&&Math.hypot(q.x-hk[0],q.z-hk[1])<30&&Math.abs(py-q.y)<3){p.flee=rand(1.6,2.6);p.wait=0;const fw=pathSample(p.path,clamp(p.d+1,0,p.path.len),this.tmp2);const away=Math.hypot(fw.x-px,fw.z-pz)>dcar?1:-1;p.dir=away;this.honked++}
   const near=dcar<5.4&&Math.abs(py-q.y)<1.7;
   if(near&&p.react<=0){p.react=rand(1.2,2.2);this.yields++;if(dcar<3.5){const future=pathSample(p.path,clamp(p.d+p.dir*1.1,0,p.path.len),this.tmp2);if(Math.hypot(future.x-px,future.z-pz)<dcar)p.dir*=-1}}
   // v10.15: carro rápido vindo perto — pulo para o lado (longe do carro) e corrida
   if(dcar<7.5&&cs>3.5&&Math.abs(py-q.y)<1.7){const nx=Math.cos(q.head),nz=-Math.sin(q.head),sg=((q.x-px)*nx+(q.z-pz)*nz)>=0?1:-1;p.latT=sg*1.05;if(p.flee<.8){p.flee=1.4;this.dodges++}}
   if(p.flee<=0)p.latT=0;p.lat+=((p.latT||0)-p.lat)*Math.min(1,dt*(p.flee>0?9:1.5));
   p.react=Math.max(0,p.react-dt);p.wait=Math.max(0,p.wait-dt);
   const walk=p.flee>0?2.5:p.react>0?(dcar<3.5?.55:0):p.wait>0?0:p.speed;
   p.d+=walk*dt*p.dir;if(p.d>=p.path.len){p.d=p.path.len;p.dir=-1;p.wait=Math.random()<.18?rand(.8,3):.2}else if(p.d<=0){p.d=0;p.dir=1;p.wait=.3}
   pathSample(p.path,p.d,q);p.x=q.x+Math.cos(q.head)*p.lat;p.y=q.y;p.z=q.z-Math.sin(q.head)*p.lat;
   const target=p.react>0&&walk===0?Math.atan2(px-p.x,pz-p.z):q.head+(p.dir<0?Math.PI:0);const angle=Math.atan2(Math.sin(target-p.head),Math.cos(target-p.head));p.head+=angle*Math.min(1,dt*7);
   p.gait+=(Math.min(1,walk/1.1)-p.gait)*Math.min(1,dt*9);p.step+=walk*dt*7.1;
  }
 }
 render(){if(this.avatars){for(const m of Object.values(this.parts))m.count=0;this.avatars.render(this.people,this.anim);return}const P=this.parts,O=this.o,C=this.color;let bag=0;
  const put=(m,i,p,x,y,z,sx,sy,sz,rx,col)=>{const h=p.height,co=Math.cos(p.head),si=Math.sin(p.head);O.position.set(p.x+(x*co+z*si)*h,p.y+y*h,p.z+(-x*si+z*co)*h);O.rotation.set(rx,p.head,0,'YXZ');O.scale.set(sx*h,sy*h,sz*h);O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,C.set(col))};
  const a=this.people;for(let i=0;i<a.length;i++){
   const p=a[i],s=Math.sin(p.step+p.phase)*p.gait,body=.025*Math.abs(s),shift=s*.045;
   put(P.hip,i,p,0,.78+body,0,.32,.18,.23,0,p.pants);
   put(P.torso,i,p,0,1.15+body,0,.36,.36,.23,shift,p.shirt);
   put(P.head,i,p,0,1.62+body,.015,.115,.145,.115,0,p.skin);
   put(P.hair,i,p,0,1.695+body,-.017,.119,.091,.118,0,p.hair);
   for(let k=0;k<2;k++){const side=k?1:-1,sw=s*side,legA=sw*.54,armA=-sw*.66;
    put(P.leg,i*2+k,p,.105*side,.435,.11*sw,.145,.43,.14,legA,p.pants);
    put(P.arm,i*2+k,p,.22*side,1.065+body,-.12*sw,.094,.34,.095,armA,p.shirt);
    put(P.shoe,i*2+k,p,.105*side,.078+Math.max(0,sw)*.06,.06+.22*sw,.15,.105,.27,0,'#212529');
   }
   if(p.bag)put(P.bag,bag++,p,0,1.17+body,-.185,.29,.38,.16,0,'#303331');
  }
  for(const [key,m] of Object.entries(P)){m.count=key==='bag'?bag:['leg','arm','shoe'].includes(key)?a.length*2:a.length;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }
}
