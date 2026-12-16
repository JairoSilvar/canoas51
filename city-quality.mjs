export {driveStep84 as driveStep} from './handling84.mjs';
import {upgradeBRWidths} from './highway84.mjs';
// Pulso Urbano: Canoas — v8.1. Pure geometry / handling / performance utilities.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const isBR=n=>n==='Rodovia BR-116'||/^Viaduto da Avenida (Inconfidência|Boqueirão)$/.test(n)||n==='Ponte Luís Carlos Prestes';
export function prepareRoadWidths(roads,names,free=true){
 for(let i=0;i<roads.length;i++){const r=roads[i];r._rid=i;
  if(!free)continue;
  if(r.c===0 && /^Viaduto da Avenida (Inconfidência|Boqueirão)$/.test(names[r.n]||'') && r.b){r.ln=3;r.w=Math.max(r.w,5.3);}
  if(r.ln&&r.c<7){if(r.c===0){if(isBR(names[r.n]||''))r.w=Math.max(r.w,r.ln*3.4/2+.25)}
   else r.w=Math.max(r.w,r.ln*(r.b?3.2:3.3)/2+(r.b?.2:.35));}
  if(!r.b&&r.c!==0&&r.c<7&&!r.mg){const take=Math.max(0,Math.min(1.3,(r.sw||0)-1.2));r.w+=take+((r.sw||0)<1?.5:0);r.sw=Math.max(0,(r.sw||0)-take);}
  // Preserve outer sidewalks; suppress inner ones during mesh construction.
 }
 if(free)upgradeBRWidths(roads,names,makeRoadIndex(roads));
}
export function makeRoadIndex(roads,extra=[]){
 const C=32,grid=new Map(),segments=[],key=(x,z)=>x+','+z;
 function add(a,b,r,id,w=r.w){const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);if(l<.05||!Number.isFinite(w))return;
  const s={a,b,r,id,w,dx,dz,l,ux:dx/l,uz:dz/l};segments.push(s);
  const R=w+22;
  for(let ix=Math.floor((Math.min(a[0],b[0])-R)/C);ix<=Math.floor((Math.max(a[0],b[0])+R)/C);ix++)
   for(let iz=Math.floor((Math.min(a[2],b[2])-R)/C);iz<=Math.floor((Math.max(a[2],b[2])+R)/C);iz++){
   const k=key(ix,iz);let q=grid.get(k);if(!q)grid.set(k,q=[]);q.push(s);}
 }
 roads.forEach((r,i)=>{if(r.c>=8)return;for(let j=1;j<r.p.length;j++)add(r.p[j-1],r.p[j],r,i)});
 for(const s of extra)add(s.a,s.b,s.r,s.id,s.w);
 const at=(x,z)=>grid.get(key(Math.floor(x/C),Math.floor(z/C)))||[];
 function project(s,x,z){const t=clamp(((x-s.a[0])*s.dx+(z-s.a[2])*s.dz)/(s.l*s.l),0,1),px=s.a[0]+s.dx*t,pz=s.a[2]+s.dz*t;return {s,x:px,z:pz,y:s.a[1]+(s.b[1]-s.a[1])*t,d:Math.hypot(x-px,z-pz),t};}
 function hits(x,z,y,pad=0,dy=1.4,exclude=-1){
  const out=[];for(const s of at(x,z)){if(s.id===exclude)continue;const q=project(s,x,z);if(q.d<s.w+pad&& (y==null||Math.abs(q.y-y)<=dy))out.push(q)}return out;
 }
 function obstruction(x,z,y,height=3,pad=.5,exclude=-1){
  // Roads occupy both the deck and a clearance envelope for moving vehicles.
  for(const s of at(x,z)){if(s.id===exclude)continue;const q=project(s,x,z);if(q.d>=s.w+pad)continue;
   if(y+height>=q.y-.45 && y<=q.y+4.5)return q;
  }return null;
 }
 function nearest(x,z,y=null,max=22){let b=null;for(const s of at(x,z)){const q=project(s,x,z);if(q.d>max||y!=null&&Math.abs(q.y-y)>2)continue;if(!b||q.d<b.d)b=q}return b}
 return {segments,at,project,hits,obstruction,nearest};
}
// Fill only same-direction parallel sections tagged as merged, never an opposing carriageway.
// Small gaps only; connectors are visual/physical, not new official road edges.
export function mergedSections(roads,index,mergeZ=1250){
 const all=[];for(const s of index.segments){const r=s.r;if(r.c!==0||!r.mg||r.b||!r.ow)continue;
  const pairAt=(p)=>{
   if(p[2]<mergeZ-20)return null;let best=null;for(const o of index.at(p[0],p[2])){if(o.id===s.id||o.r.c!==2||!o.r.mg||o.r.b||!o.r.ow)continue;
    if((s.ux*o.ux+s.uz*o.uz)*r.ow*o.r.ow<.94)continue;const q=index.project(o,p[0],p[2]);if(q.t<.001||q.t>.999){const along=Math.abs((q.x-p[0])*s.ux+(q.z-p[2])*s.uz);if(along>2.3)continue}
    if(q.d>r.w+o.w+6||q.d<2||Math.abs(p[1]-q.y)>1.25)continue;
    const lateral=Math.abs((q.x-p[0])*(-s.uz)+(q.z-p[2])*s.ux);
    if(lateral<q.d*.93)continue;if(!best||q.d<best.d)best=q;
   }return best};
  // subsegments keep width transition smooth and avoid long cross-lane jumps
  let prev=null;const n=Math.max(1,Math.ceil(s.l/5));
  for(let i=0;i<=n;i++){const f=i/n,p=[s.a[0]+s.dx*f,s.a[1]+(s.b[1]-s.a[1])*f,s.a[2]+s.dz*f],q=pairAt(p);
   if(q&&prev&&((Math.abs(q.d-prev.q.d)<3&&q.s.id===prev.q.s.id)||(Math.abs(q.d-prev.q.d)<1.5&&Math.hypot(q.x-prev.q.x,q.z-prev.q.z)<9))){
    const a=[(prev.p[0]+prev.q.x)/2,(prev.p[1]+prev.q.y)/2,(prev.p[2]+prev.q.z)/2],b=[(p[0]+q.x)/2,(p[1]+q.y)/2,(p[2]+q.z)/2];
    if(Math.hypot(a[0]-b[0],a[2]-b[2])>.3){const w=Math.max(1.0,Math.max(q.d,prev.q.d)/2-Math.min(r.w,q.s.w)+2.0);
    all.push({id:s.id,r,a,b,w,quad:[prev.p,p,[q.x,q.y,q.z],[prev.q.x,prev.q.y,prev.q.z]],neighbor:q.s.id});}
   }prev=q?{p,q}:null;
  }
 }return all;
}
export function placeRoadside(index,x,z,y,foot,height,preferred=null,limit=12,removeMajor=false){
 const bad=index.obstruction(x,z,y,height,foot);if(!bad)return {x,z,y,moved:false};
 if(removeMajor&&(bad.s.r.c===0||bad.s.r.mg||bad.s.r.b))return null;
 // try the closest normal first, then the opposite side only if it is also clear of every road.
 const s=bad.s,nx=-s.uz,nz=s.ux,side=preferred==null?((x-bad.x)*nx+(z-bad.z)*nz>=0?1:-1):preferred;
 for(let step=.6;step<=limit;step+=.8)for(const sd of [side,-side]){
  const off=s.w+foot+step,px=bad.x+nx*sd*off,pz=bad.z+nz*sd*off;
  if(Math.hypot(px-x,pz-z)>limit)continue;
  if(!index.obstruction(px,pz,y,height,foot))return {x:px,z:pz,y,moved:true};
 }return null;
}
export function canPlacePier(index,x,z,ground,deck,rid,radius=.9){
 return deck-ground>3.1&&!index.obstruction(x,z,ground,Math.max(0,deck-ground-2.45),radius,rid);
}
// Simcade: progressive steering and actual separation between braking and reverse.
export const PERF={low:{dpr:.8,range:365,detail:180,shadow:false,post:false,traffic:150},mid:{dpr:1,range:470,detail:240,shadow:false,post:false,traffic:210},high:{dpr:1.35,range:620,detail:340,shadow:true,post:true,traffic:260}};
export function adaptiveTier(tier,fps,lowWindows,goodWindows,target=45){
 if(lowWindows>=3&&fps<target*.78)return tier==='high'?'mid':'low';
 if(goodWindows>=8&&fps>target*1.22)return tier==='low'?'mid':'high';
 return tier;
}
