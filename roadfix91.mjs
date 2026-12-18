// Canoas 51 v9.1 — costura de falhas na malha viária.
// Os dados (GeoCanoas + OpenStreetMap) têm pontas de rua que param a poucos metros da continuação
// (avenida partida em dois trechos, rua que "morre" a 3 m do cruzamento). No jogo isso aparece como
// buraco no asfalto, terra rebaixada e "parede invisível". Esta etapa roda uma vez, antes de montar
// a rede de direção, as malhas, o relevo e os prédios, e acrescenta trechos curtos de ligação.
// Regras conservadoras: só liga pontas alinhadas, no mesmo nível, sem cruzar viaduto, com limite de distância.

const V=(a,b)=>[b[0]-a[0],b[2]-a[2]];
const L=v=>Math.hypot(v[0],v[1]);
const U=v=>{const l=L(v)||1;return [v[0]/l,v[1]/l]};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];

function outward(P,end){// tangente que sai da rua pela ponta (média dos últimos ~12 m)
  const n=P.length;let i0=end===0?0:n-1,step=end===0?1:-1,acc=0,j=i0;
  while(j+step>=0&&j+step<n&&acc<12){acc+=L(V(P[j],P[j+step]));j+=step}
  return U(V(P[j],P[i0]));
}

export function fixRoadGaps(D,opt={}){
  const R=D.roads,names=D.roadNames||[],G=10,grid=new Map(),key=(x,z)=>Math.floor(x/G)+'|'+Math.floor(z/G);
  const MAX_FACE=opt.maxFace??30,MAX_FACE_MAIN=opt.maxFaceMain??45,MAX_T=opt.maxT??18,MAXDY=opt.maxDy??1.2;
  R.forEach((r,ri)=>r.p.forEach((p,pi)=>{const k=key(p[0],p[2]);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push([ri,pi])}));
  const near=(x,z,rad)=>{const out=new Set(),c=Math.ceil(rad/G),gx=Math.floor(x/G),gz=Math.floor(z/G);
    for(let i=gx-c;i<=gx+c;i++)for(let j=gz-c;j<=gz+c;j++){const a=grid.get(i+'|'+j);if(a)for(const [ri] of a)out.add(ri)}return out};
  const segNear=(x,z,y,ri)=>{const P=R[ri].p;let best=null;
    for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],vx=b[0]-a[0],vz=b[2]-a[2],l2=vx*vx+vz*vz||1e-9;
      const t=Math.max(0,Math.min(1,((x-a[0])*vx+(z-a[2])*vz)/l2)),px=a[0]+vx*t,pz=a[2]+vz*t,d=Math.hypot(x-px,z-pz),py=a[1]+(b[1]-a[1])*t;
      if(Math.abs(py-y)>MAXDY+1.5)continue;if(!best||d<best.d)best={d,i,t,x:px,z:pz,y:py}}return best};
  // raio a partir da ponta: primeiro cruzamento com a linha central de outra rua
  const rayHit=(o,dir,maxLen,y,skip)=>{let best=null;for(const ri of near(o[0]+dir[0]*maxLen/2,o[2]+dir[1]*maxLen/2,maxLen/2+G)){if(ri===skip)continue;const r=R[ri];if(r.c===8)continue;const P=r.p;
      for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],ex=b[0]-a[0],ez=b[2]-a[2],den=dir[0]*ez-dir[1]*ex;if(Math.abs(den)<1e-6)continue;
        const ax=a[0]-o[0],az=a[2]-o[2],s=(ax*ez-az*ex)/den,u=(ax*dir[1]-az*dir[0])/den;if(s<.3||s>maxLen||u<0||u>1)continue;
        const py=a[1]+(b[1]-a[1])*u;if(Math.abs(py-y)>MAXDY)continue;if(!best||s<best.s)best={s,ri,x:o[0]+dir[0]*s,z:o[2]+dir[1]*s,y:py,cos:Math.abs(U([ex,ez])[0]*dir[0]+U([ex,ez])[1]*dir[1])}}}return best};

  const ends=[];R.forEach((r,ri)=>{if(r.c===8||r.p.length<2)return;for(const end of [0,r.p.length-1]){const p=r.p[end];
    // já ligada? alguma outra rua passa a menos de 1 m da ponta
    let linked=false;for(const rj of near(p[0],p[2],3)){if(rj===ri)continue;const s=segNear(p[0],p[2],p[1],rj);if(s&&s.d<1&&Math.abs(s.y-p[1])<MAXDY){linked=true;break}}
    if(!linked)ends.push({ri,end,p,dir:outward(r.p,end)})}});

  const added=[],used=new Set(),log=[];
  const mk=(A,pts,kind,partner)=>{const a=R[A.ri],b=partner!=null?R[partner]:a;const w=Math.min(a.w,b.w),flowOK=partner==null||kind!=='frente'||((A.end===0)!==(A.pEnd===0)),ow=a.ow&&flowOK&&(kind==='T'||b.ow===a.ow)?a.ow:0;
    // sentido do trecho igual ao da rua de origem (mão única continua coerente)
    const seq=A.end===0?pts.slice().reverse():pts;if(a.j)a.j[A.end]=1;if(kind==='frente'&&b.j&&A.pEnd!=null)b.j[A.pEnd]=1;
    const r={n:a.n,c:Math.max(a.c===0?0:1,Math.min(a.c,b.c)),w,sw:Math.min(a.sw||0,b.sw||0),ow,l:a.l||0,b:0,p:seq.map(q=>[+q[0].toFixed(2),+q[1].toFixed(3),+q[2].toFixed(2)]),j:seq.map((_,i)=>i===0||i===seq.length-1?1:0),fix91:kind};
    if(a.ln)r.ln=a.ln;if(a.mg&&b.mg)r.mg=1;added.push(r);
    log.push({kind,from:names[a.n]||'',to:names[b.n]||'',x:+A.p[0].toFixed(1),z:+A.p[2].toFixed(1),len:+L(V(pts[0],pts[pts.length-1])).toFixed(1)})};
  const densify=(a,b)=>{const n=Math.max(1,Math.ceil(L(V(a,b))/6)),o=[];for(let i=0;i<=n;i++){const t=i/n;o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t])}return o};

  // 1) pontas frente a frente (avenida partida em dois trechos)
  const cand=[];for(let i=0;i<ends.length;i++)for(let k=i+1;k<ends.length;k++){const A=ends[i],B=ends[k];if(A.ri===B.ri)continue;
    const ra=R[A.ri],rb=R[B.ri];if(ra.b||rb.b)continue;const d=L(V(A.p,B.p));const same=ra.n===rb.n&&ra.n!=null;const main=Math.min(ra.c,rb.c)<=4;
    const lim=same&&main?MAX_FACE_MAIN:MAX_FACE;if(d<.6||d>lim)continue;if(Math.abs(A.p[1]-B.p[1])>MAXDY)continue;
    if(!same&&d>12)continue;// nomes diferentes só bem perto
    const ab=U(V(A.p,B.p));const fa=dot(A.dir,ab),fb=dot(B.dir,[-ab[0],-ab[1]]);if(fa<.8||fb<.8)continue;
    if((ra.c===0)!==(rb.c===0))continue;// não liga rodovia com rua comum
    cand.push({A,B,d,score:d-(same?8:0)})}
  cand.sort((x,y)=>x.score-y.score);
  for(const c of cand){const ka=c.A.ri+':'+c.A.end,kb=c.B.ri+':'+c.B.end;if(used.has(ka)||used.has(kb))continue;used.add(ka);used.add(kb);
    // prolonga 0,8 m para dentro de cada lado: sem fresta entre faixas
    const a=c.A.p,b=c.B.p,ab=U(V(a,b));const a0=[a[0]-ab[0]*.8,a[1],a[2]-ab[1]*.8],b0=[b[0]+ab[0]*.8,b[1],b[2]+ab[1]*.8];
    c.A.pEnd=c.B.end;mk(c.A,densify(a0,b0),'frente',c.B.ri)}

  // 2) ponta que para antes de encostar na rua transversal (T)
  for(const A of ends){const ka=A.ri+':'+A.end;if(used.has(ka))continue;const ra=R[A.ri];if(ra.b)continue;
    const h=rayHit(A.p,A.dir,MAX_T+ra.w,A.p[1],A.ri);if(!h)continue;const rb=R[h.ri];if(rb.b)continue;
    if((ra.c===0)!==(rb.c===0))continue;if(h.cos>.97)continue;// raio paralelo à outra rua: não é T
    const gap=h.s;if(gap<.6||gap>Math.min(MAX_T,rb.w+(rb.sw||0)+4))continue;
    used.add(ka);const end=[h.x+A.dir[0]*Math.min(1.2,rb.w*.3),h.y,h.z+A.dir[1]*Math.min(1.2,rb.w*.3)];
    mk(A,densify([A.p[0]-A.dir[0]*.8,A.p[1],A.p[2]-A.dir[1]*.8],end),'T',h.ri)}

  for(const r of added)R.push(r);
  return {added:added.length,frente:log.filter(l=>l.kind==='frente').length,T:log.filter(l=>l.kind==='T').length,soltas:ends.length,log};
}
