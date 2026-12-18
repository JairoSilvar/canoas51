// Canoas 51 v10.1 — viagem rápida. Regras inspiradas no mercado:
//  • Forza Horizon 6: grátis desde o início, só para ruas já percorridas e lugares já descobertos;
//  • Need for Speed Heat: não dá para viajar com a polícia atrás;
//  • GTA (táxi/ônibus/trem): o transporte da cidade vira atalho — aqui, as estações do Trensurb já visitadas.
// Regra própria: à noite, com dinheiro na mão, não se viaja (o dinheiro tem que ir dirigindo até a garagem).

// conjunto de ruas percorridas como bits (cabe em ~400 bytes para 3 mil ruas)
export function newBits(n){return new Uint8Array(Math.ceil(n/8))}
export function setBit(b,i){if(i<0||(i>>3)>=b.length)return false;const m=1<<(i&7),had=(b[i>>3]&m)!==0;b[i>>3]|=m;return !had}
export function hasBit(b,i){return i>=0&&(i>>3)<b.length&&(b[i>>3]&(1<<(i&7)))!==0}
export function countBits(b){let c=0;for(const v of b){let x=v;while(x){c+=x&1;x>>=1}}return c}
export function encodeBits(b){let s='';for(const v of b)s+=String.fromCharCode(v);return btoa(s)}
export function decodeBits(str,n){const b=newBits(n);if(!str)return b;try{const s=atob(str);for(let i=0;i<Math.min(s.length,b.length);i++)b[i]=s.charCodeAt(i)}catch(e){}return b}

// pode viajar agora? devolve {ok, motivo}
export function canTravel({wanted=0,eventOn=false,night=false,hand=0,mode='free'}={}){
  if(mode!=='free')return {ok:false,motivo:'A viagem rápida funciona no modo livre.'};
  if(eventOn)return {ok:false,motivo:'Termine ou abandone a prova antes de viajar.'};
  if(wanted>0)return {ok:false,motivo:'Com a polícia atrás não dá: despiste primeiro.'};
  if(night&&hand>0)return {ok:false,motivo:'À noite, com dinheiro na mão, leve-o dirigindo até uma garagem G.'};
  return {ok:true,motivo:''}}

// escolhe o destino de um toque no mapa: primeiro um ícone perto (em pixels), senão o ponto de rua percorrida mais perto (em metros)
export function pickTarget(tap,icons,roadPoint,{iconPx=34,roadM=45}={}){
  let best=null,bd=iconPx;for(const ic of icons){const d=Math.hypot(ic.sx-tap.sx,ic.sy-tap.sy);if(d<=bd){bd=d;best=ic}}
  if(best)return {kind:best.kind,nm:best.nm,x:best.x,z:best.z};
  const r=roadPoint(tap.wx,tap.wz);if(r&&r.d<=roadM)return {kind:'rua',nm:r.nm||'Rua',x:r.x,z:r.z};
  return null}
