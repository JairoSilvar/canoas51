// Canoas 51 v10 — carreira de cidade: selos dos 14 bairros, dinheiro "na mão" à noite (só vale na garagem)
// e desafios da semana. Lógica pura, sem DOM e sem three.js, para poder ser testada no Node.

export const BAIRRO_KM = 2.0;        // km dirigidos dentro do bairro para completar essa parte
export const BAIRRO_RUAS = 12;       // ruas diferentes percorridas no bairro
export const BAIRRO_MON_MAX = 5;   // bairro com muitos monumentos (Centro) pede no máximo 5
export const SELO_CR = 1500, SELO_XP = 200;
export const PERDA_PRESO = 0.5;      // parte do dinheiro na mão perdida ao ser preso

export function freshState(){return {v:1,b:{},garages:[],hand:0,banked:0,lost:0,week:{key:'',prog:{},done:{}}}}

export function normalize(s){const f=freshState();if(!s||typeof s!=='object')return f;
  return {v:1,b:s.b&&typeof s.b==='object'?s.b:{},garages:Array.isArray(s.garages)?s.garages:[],hand:Math.max(0,+s.hand||0),banked:+s.banked||0,lost:+s.lost||0,
    week:s.week&&typeof s.week==='object'?{key:s.week.key||'',prog:s.week.prog||{},done:s.week.done||{}}:f.week}}

function rec(s,name){return s.b[name]||(s.b[name]={m:0,st:[],mon:[],done:false})}

// progresso 0..1: 40% distância, 40% ruas, 20% monumentos (se o bairro não tiver monumento, distância e ruas valem 50% cada)
export function bairroProgress(r,monTotal){if(!r)return 0;const km=Math.min(1,r.m/1000/BAIRRO_KM),ru=Math.min(1,r.st.length/BAIRRO_RUAS);
  if(!monTotal)return km*.5+ru*.5;return km*.4+ru*.4+Math.min(1,r.mon.length/Math.min(monTotal,BAIRRO_MON_MAX))*.2}

// registra movimento dentro do bairro; devolve {selo:true} quando completa
export function drive(s,name,meters,street,monTotal){if(!name)return null;const r=rec(s,name);r.m+=Math.max(0,meters);
  if(street&&!r.st.includes(street)&&r.st.length<64)r.st.push(street);return checkSelo(s,name,monTotal)}
export function visitMon(s,name,monId,monTotal){const r=rec(s,name);if(!r.mon.includes(monId))r.mon.push(monId);return checkSelo(s,name,monTotal)}
function checkSelo(s,name,monTotal){const r=s.b[name];if(r.done)return null;if(bairroProgress(r,monTotal)>=.999){r.done=true;if(!s.garages.includes(name))s.garages.push(name);return {selo:true,cr:SELO_CR,xp:SELO_XP}}return null}

// dinheiro de rua: de dia vai direto para a conta; à noite fica na mão até a garagem
export function earn(s,cr,night){cr=Math.max(0,Math.floor(cr));if(!cr)return {direct:0,hand:0};if(night){s.hand+=cr;return {direct:0,hand:cr}}return {direct:cr,hand:0}}
export function bank(s,heatPeak=0){const bonus=1+.25*Math.min(5,heatPeak);const v=Math.floor(s.hand*bonus);s.banked+=v;s.hand=0;return v}
export function caught(s){const l=Math.floor(s.hand*PERDA_PRESO);s.hand-=l;s.lost+=l;return l}
// combo de estilo vira dinheiro quando termina sem batida (pontos/20, até 600 CR por combo)
export function comboCash(points){return Math.min(600,Math.floor(Math.max(0,points)/20))}

// semana ISO (segunda a domingo), ex.: "2026-W51"
export function weekKey(d=new Date()){const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);
  const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));const wk=Math.ceil(((t-y0)/864e5+1)/7);return t.getUTCFullYear()+'-W'+String(wk).padStart(2,'0')}
function hash(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}

// três desafios iguais para todos os jogadores na mesma semana
export function weeklyChallenges(key,ctx){const h=hash(key),bs=ctx.bairros||[],traps=ctx.traps||[];
  const b=bs.length?bs[h%bs.length]:null,t=traps.length?traps[(h>>>8)%traps.length]:null,peak=2+((h>>>16)%2);
  const out=[];
  if(b)out.push({id:'rolê',kind:'km',bairro:b,goal:3+((h>>>4)%3),cr:900,txt:`Rodar ${3+((h>>>4)%3)} km no bairro ${b}`});
  if(t)out.push({id:'radar',kind:'trap',trap:t.id,goal:t.goal,cr:1000,txt:`Passar no radar 51 da ${t.street} a ${t.goal} km/h ou mais`});
  out.push({id:'fuga',kind:'escape',goal:peak,cr:1200,txt:`Escapar de uma perseguição com ${peak} estrelas ou mais`});
  out.push({id:'banco',kind:'bank',goal:1500,cr:800,txt:'Guardar 1.500 CR na garagem à noite (somando a semana)'});
  return out}

// avança um desafio; devolve a lista dos concluídos agora
export function weeklyEvent(s,key,list,ev){if(s.week.key!==key)s.week={key,prog:{},done:{}};const fin=[];
  for(const c of list){if(s.week.done[c.id])continue;let p=s.week.prog[c.id]||0;
    if(c.kind==='km'&&ev.type==='km'&&ev.bairro===c.bairro)p+=ev.km;
    else if(c.kind==='trap'&&ev.type==='trap'&&ev.id===c.trap)p=Math.max(p,ev.v);
    else if(c.kind==='escape'&&ev.type==='escape')p=Math.max(p,ev.peak);
    else if(c.kind==='bank'&&ev.type==='bank')p+=ev.v;
    else continue;
    s.week.prog[c.id]=p;if(p>=c.goal){s.week.done[c.id]=true;fin.push(c)}}
  return fin}
