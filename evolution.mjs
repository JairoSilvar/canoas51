// NEXO 4304 — V8: mechanics are pure and testable, no network or DOM dependency.
const num = (x,max=1e9)=>Number.isFinite(x)?Math.max(0,Math.min(max,x)):0;
export const TUNES=Object.freeze({
 street:{label:'Rua',acc:1,max:1,grip:1,turn:1,brake:1},
 grip:{label:'Aderência',acc:.95,max:.94,grip:1.22,turn:1.10,brake:1.12},
 power:{label:'Potência',acc:1.17,max:1.06,grip:.88,turn:.92,brake:.96}
});
export const MILESTONES=[
 {id:'pilot',name:'Primeiros quilômetros',desc:'Percorrer 2 km',target:2000,field:'meters',xp:150,credits:250},
 {id:'tour',name:'Conhecedor de Canoas',desc:'Percorrer 15 km',target:15000,field:'meters',xp:300,credits:600},
 {id:'finish',name:'Primeira chegada',desc:'Concluir um evento',target:1,field:'events',xp:200,credits:350},
 {id:'winner',name:'No lugar mais alto',desc:'Vencer 3 eventos',target:3,field:'wins',xp:500,credits:1000},
 {id:'drift',name:'Controle lateral',desc:'Acumular 1.500 pontos de drift',target:1500,field:'drift',xp:250,credits:450},
 {id:'clean',name:'Precisão',desc:'Concluir 2 eventos sem colisões',target:2,field:'clean',xp:300,credits:600}
];
export function profile(raw){
 const p={version:1}; raw=raw&&typeof raw==='object'?raw:{};
 for(const k of ['xp','credits','meters','events','wins','clean','drift','top','hits'])p[k]=num(raw[k]);
 p.earned=MILESTONES.filter(m=>Array.isArray(raw.earned)&&raw.earned.includes(m.id)).map(m=>m.id);
 p.unlocked=['street',...['grip','power'].filter(k=>Array.isArray(raw.unlocked)&&raw.unlocked.includes(k))];
 return p;
}
export const level=p=>Math.floor(num(p.xp)/500)+1;
export function unlock(p,k){
 if(!['grip','power'].includes(k)||p.unlocked.includes(k))return false;
 const price=k==='grip'?450:650;if(p.credits<price)return false;
 p.credits-=price;p.unlocked.push(k);return true;
}
export function awardMilestones(p){
 const fresh=[];
 for(const m of MILESTONES)if(!p.earned.includes(m.id)&&p[m.field]>=m.target){
  p.earned.push(m.id);p.xp+=m.xp;p.credits+=m.credits;fresh.push(m);
 }return fresh;
}
export function drive(p,meters,drift,top,hits){
 p.meters+=num(meters,1000);p.drift+=num(drift,1e5);p.top=Math.max(p.top,num(top,500));p.hits+=num(hits,100);
}
export function reward(p,{win=false,hits=0,style=0,mode='race'}={}){
 const clean=hits===0;const base=mode==='tt'?180:mode==='street'?220:240;
 const xp=Math.round(base+(win?150:0)+(clean?100:0)+Math.min(150,num(style)/30));
 const credits=Math.round(base*1.4+(win?220:0)+(clean?130:0)+Math.min(220,num(style)/20));
 p.events++;if(win)p.wins++;if(clean)p.clean++;p.xp+=xp;p.credits+=credits;
 return {xp,credits,clean};
}
export function tuning(tune,wet){
 const t=TUNES[tune]||TUNES.street;
 return {...t,grip:t.grip*(wet?.82:1),brake:t.brake*(wet?.83:1),turn:t.turn*(wet?.96:1)};
}
export function gamepad(p){
 const b=i=>num(p?.buttons?.[i]?.value,1),x=p?.axes?.[0]||0;
 return {steer:Math.abs(x)<.16?0:Math.sign(x)*Math.min(1,(Math.abs(x)-.16)/.84),gas:Math.max(b(7),b(0)),brake:Math.max(b(6),b(1)),hand:b(2)>.45,nitro:b(3)>.45||b(5)>.45,pause:b(9)>.5,cam:b(4)>.5};
}
export function trafficDetail(kind,k){
 return kind==='truck'?(k%2===0?'short':'rigid'):kind;
}
