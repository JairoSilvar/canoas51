// Canoas 51 · v8.8 — modelo de perseguição (estado puro, sem DOM/Three.js). Sistema fictício e original.
// Padrões de mercado seguidos (NFS Most Wanted/Heat, GTA V):
//  • Velocidade NÃO gera procura — correr é o propósito do jogo.
//  • Procura nasce de infrações VISTAS por uma viatura: bater no trânsito, contramão sustentada, colidir com viatura.
//  • Barra de fuga (verde): enche quando nenhuma viatura te vê; cheia → "resfriamento" (estrelas piscando).
//  • No resfriamento, cada estrela se apaga após alguns segundos escondido; ser visto devolve a perseguição no nível atual.
//  • Barra de captura (vermelha): enche quando você fica lento e cercado; cheia → CAPTURADO.
//  • Viaturas têm resistência: batidas — principalmente laterais — as tiram da perseguição.
export const RESPONSE=[0,1,2,3,4,6];               // viaturas ativas por nível
export const CAPTURE_SECONDS=[0,3.2,2.9,2.6,2.3,2.0];
export const VISION=[0,70,80,90,100,110];          // raio de visão (m) das viaturas por nível
export const EVADE_SECONDS=l=>4+l*1.4;             // tempo sem ser visto para entrar em resfriamento
export const COOL_STEP=l=>5+l*1.6;                 // segundos escondido para apagar uma estrela
export const HEAT_GAIN={police:24,collision:14,wrongway:10,wreck:18,pedestrian:20};
export const COP_HP={car:100,pickup:140};
const tier=h=>Math.min(5,Math.max(1,1+Math.floor(h/20)));
export function newPursuit(){return {level:0,heat:0,status:'idle',reason:'',age:0,evade:0,cool:0,arrest:0,sustain:0,contactCooldown:0,peak:0,wrecked:0,seen:false,wrong:0}}
// Registra uma infração. `witnessed` é obrigatório para infrações de trânsito (colisão/contramão):
// sem viatura vendo, não há procura. Bater numa viatura sempre conta.
export function offense(w,type,witnessed=true){
 if(type==='speed')return false;                   // nunca por excesso de velocidade
 if(!witnessed&&type!=='police'&&type!=='wreck')return false;
 if(w.contactCooldown>0&&type!=='wreck')return false;
 const before=w.level;w.heat=Math.min(99,Math.max(w.heat,before?(before-1)*20:0)+(HEAT_GAIN[type]||12));w.level=tier(w.heat);
 w.peak=Math.max(w.peak,w.level);w.reason=type;w.status='pursuit';w.evade=0;w.cool=0;w.contactCooldown=1.2;
 if(!before){w.age=0;w.arrest=0;w.sustain=0;w.wrecked=0}
 return !before||w.level!==before;
}
// Avanço por quadro. seen = alguma viatura ativa te vê (distância < VISION e mesmo nível de via).
export function pursuitStep(w,dt,{seen=false,distance=Infinity,closeUnits=0,speed=0}={}){
 w.contactCooldown=Math.max(0,w.contactCooldown-dt);
 if(!w.level)return null;
 w.age+=dt;w.seen=seen;let result=null;
 if(seen){
  if(w.status==='cooldown'){result='spotted'}
  w.status='pursuit';w.cool=0;w.evade=Math.max(0,w.evade-dt*.5);
  w.sustain+=dt;if(w.sustain>=26&&w.level<5){w.sustain=0;w.heat=Math.min(99,w.level*20+5);w.level=tier(w.heat);w.peak=Math.max(w.peak,w.level);result='alert'}
 }else{
  w.sustain=Math.max(0,w.sustain-dt);
  if(w.status!=='cooldown'){w.status='evade';w.evade+=dt/EVADE_SECONDS(w.level);if(w.evade>=1){w.evade=1;w.status='cooldown';w.cool=0;result='cooldown'}}
  else{w.cool+=dt;if(w.cool>=COOL_STEP(w.level)){w.cool=0;w.level--;w.heat=w.level?(w.level-1)*20+10:0;if(!w.level){w.status='escaped';return 'escaped'}result='drop'}}
 }
 // captura: lento e cercado (só com viatura muito perto)
 const contained=closeUnits>0&&distance<9&&speed<20;
 w.arrest=contained?w.arrest+dt:Math.max(0,w.arrest-dt*1.6);
 if(w.arrest>=CAPTURE_SECONDS[w.level]){w.status='caught';return 'caught'}
 return result;
}
// Dano numa viatura após colisão com o jogador. Lateral (T-bone / "ombro") pesa mais, como nos jogos de mercado.
// relLat: velocidade relativa lateral (m/s, no referencial da viatura); relLong: longitudinal.
export function copDamage({relLat=0,relLong=0,side=false}){
 const lat=Math.abs(relLat),lon=Math.abs(relLong);
 if(side)return Math.max(0,lat*3.4+lon*.6-6);          // batida de lado: ~15 m/s lateral ≈ 45 de dano
 return Math.max(0,lon*1.5+lat*1.2-8);                  // traseira/frente: bem menos efetivo
}
export function unitGoal(level){return RESPONSE[Math.max(0,Math.min(5,level|0))]}
