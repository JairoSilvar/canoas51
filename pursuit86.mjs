// Fictional arcade chase state; no real police procedure or map of enforcement sites.
export function newPursuit(){return {level:0,heat:0,speeding:0,last:0,contactCooldown:0,age:0,clear:0,arrest:0,status:'idle',reason:''}}
export function offense(w,type){if(w.contactCooldown>0&&type!=='speed')return false;
 const before=w.level;w.heat=Math.min(100,w.heat+(type==='police'?48:type==='collision'?18:25));w.level=w.heat>=70?3:w.heat>=40?2:1;
 w.reason=type;w.last=0;w.clear=0;w.arrest=0;w.status='pursuit';if(!before)w.age=0;if(type!=='speed')w.contactCooldown=1.8;
 return !before||w.level!==before;
}
export function pursuitStep(w,dt,{active=true,speed=0,limit=60,distance=Infinity,units=0,stopped=false}={}){
 if(!active)return null;
 w.contactCooldown=Math.max(0,w.contactCooldown-dt);w.last+=dt;
 if(speed>limit+17){w.speeding+=dt;if(w.speeding>=3.2&&(!w.level||w.last>12)){w.speeding=0;if(offense(w,'speed'))return 'alert'}}
 else w.speeding=Math.max(0,w.speeding-dt*2);
 if(!w.level)return null;
 w.age+=dt;
 // A short dispatch grace period prevents immediate escape before NPCs travel into view.
 const lost=w.age>12&&(!units||distance>115+15*w.level);
 w.clear=lost?w.clear+dt:Math.max(0,w.clear-dt*2.5);w.status=lost?'cooldown':'pursuit';
 w.arrest=stopped&&distance<10&&units?w.arrest+dt:Math.max(0,w.arrest-2*dt);
 if(w.arrest>=5.5){Object.assign(w,newPursuit());return 'caught'}
 if(w.clear>=13+3*w.level){Object.assign(w,newPursuit());return 'escaped'}
 return null;
}
// Bounded best-first route selecting first permitted junction transition.
export function chaseJunction({start,edges,adj,nodePos,target,exclude,accept,maxNodes=360}){
 const heap=[],best=new Map([[start,0]]);
 const h=n=>{const p=nodePos(n);return Math.hypot(p[0]-target.x,p[1]-target.z)};
 const push=(p)=>{heap.push(p);let i=heap.length-1;while(i){let j=(i-1)>>1;if(heap[j].f<=p.f)break;heap[i]=heap[j];i=j}heap[i]=p};
 const pop=()=>{const a=heap[0],v=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++;if(heap[j].f>=v.f)break;heap[i]=heap[j];i=j}heap[i]=v}return a};
 push({node:start,c:0,f:h(start),first:null});let chosen=null,metric=Infinity;
 for(let k=0;heap.length&&k<maxNodes;k++){const p=pop();if(p.c>(best.get(p.node)??Infinity))continue;const hd=h(p.node);if(p.first){const score=hd+p.c*.24;if(score<metric){metric=score;chosen=p.first}if(hd<20)return p.first}
  for(const [id,dir,next] of adj.get(p.node)||[]){if(!p.first&&(id===exclude||!accept(id,dir)))continue;const e=edges[id];if(!e)continue;const c=p.c+e.L;if(c<(best.get(next)??Infinity)){best.set(next,c);push({node:next,c,f:c+hd*.05+h(next),first:p.first||{id,dir}})}}
 }return chosen
}
