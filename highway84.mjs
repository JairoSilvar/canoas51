// Reconcile the recorded lane count with minimum clearance between opposing carriageways.
const BR=n=>n==='Rodovia BR-116'||/^Viaduto da Avenida (Inconfidência|Boqueirão)$/.test(n)||n==='Ponte Luís Carlos Prestes';
export const isPrimaryBR=(r,names)=>r.c===0&&BR(names[r.n]||'');
export const desiredHalf=(lanes,existing)=>Math.max(existing,lanes*3.55/2+.62);
export function upgradeBRWidths(roads,names,index){
 const main=roads.filter(r=>isPrimaryBR(r,names)),set=new Set(main.map(r=>r._rid)),targets=new Map(),base=new Map(),pairs=new Map();
 for(const r of main){const n=/Viaduto da Avenida (Inconfidência|Boqueirão)/.test(names[r.n]||'')&&r.b?3:Math.max(1,Math.min(6,r.ln||Math.round(r.w*2/3.4)));r.ln=n;base.set(r._rid,r.w);targets.set(r._rid,desiredHalf(n,r.w))}
 for(const s of index.segments){if(!set.has(s.id)||!s.r.ow)continue;for(const f of [0,.5,1]){
  const x=s.a[0]+s.dx*f,z=s.a[2]+s.dz*f,y=s.a[1]+(s.b[1]-s.a[1])*f;
  for(const o of index.at(x,z)){if(!set.has(o.id)||o.id<=s.id||!o.r.ow||(s.ux*o.ux+s.uz*o.uz)*s.r.ow*o.r.ow>-.87)continue;
   const q=index.project(o,x,z);if(Math.abs(y-q.y)>1.25||q.d>24||q.d<3||q.t<.015||q.t>.985||Math.abs((q.x-x)*(-s.uz)+(q.z-z)*s.ux)<q.d*.93)continue;
   const k=s.id+':'+o.id,old=pairs.get(k);if(!old||q.d<old.d)pairs.set(k,{a:s.id,b:o.id,d:q.d});
  }
 }}
 for(let j=0;j<3;j++)for(const {a,b,d} of pairs.values()){const x=targets.get(a),z=targets.get(b),excess=x+z-d+.36;if(excess<=0)continue;const fa=Math.max(0,x-roads[a].ln*1.5),fb=Math.max(0,z-roads[b].ln*1.5),total=fa+fb;if(total>0){const amount=Math.min(excess,total);targets.set(a,x-amount*fa/total);targets.set(b,z-amount*fb/total)}}
 for(const r of main){r.w=Math.round(targets.get(r._rid)*100)/100;r._br84=1;r._oldWidth84=base.get(r._rid)}
 return {roads:main.length,pairs:pairs.size}
}
export function roadContinuation(a,b,dot,vertical,endpointDistance){return vertical<1.65&&dot>.83&&endpointDistance<4.2&&a.c===0&&b.c===0&&a.ow&&b.ow&&a.br116&&b.br116}
export function edgeVelocity(vx,vz,nx,nz,impact){const vn=vx*nx+vz*nz;if(vn<=0)return{x:vx,z:vz};const damp=Math.max(.78,1-impact*.009);return{x:(vx-vn*nx)*damp,z:(vz-vn*nz)*damp}}
