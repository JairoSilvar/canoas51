(()=>{
 const $=id=>document.getElementById(id),shots=[...document.querySelectorAll('.intro-shot')],card=[
  ['CENTRO · AV. GETÚLIO VARGAS','A cidade acende.','Neon, asfalto molhado e trânsito de madrugada.'],
  ['CANOAS · RIO GRANDE DO SUL','Uma cidade de verdade.','Ruas, prédios e rios no mapa real de Canoas.'],
  ['RIO GRAVATAÍ · BR-116','Do rio à rodovia.','Pôr do sol sobre a ponte, na divisa com Porto Alegre.'],
  ['BAIRROS','Cada rua tem história.','Caixas d\'água, fios nos postes e gente na calçada.'],
  ['CANOAS 51','Escolha teu caminho.','Racha noturno, eliminação, drift e rachas pela cidade.']
 ];
 const duration=3400;let index=0,elapsed=0,playing=false,last=0,timer=null,opening=false,booting=true;
 let release;window.__boot87=new Promise(r=>release=r);release();// v8.8: carrega o mundo 3D por trás da abertura
 const ready=()=>!!window.__worldReady87;let waitT=null;
 const saved=()=>{try{return sessionStorage.getItem('canoas_intro87')||localStorage.getItem('bahh6_autostart')==='1'}catch{return false}};
 function draw(){const c=card[index];$('introEye').textContent=c[0];$('introHeadline').textContent=c[1];$('introLine').textContent=c[2];shots.forEach((el,i)=>el.classList.toggle('on',i===index));[...$('introDots').children].forEach((el,i)=>{el.classList.toggle('active',i===index);el.setAttribute('aria-current',i===index?'step':'false')});$('introPrev').disabled=index===0;$('introNext').disabled=index===card.length-1;$('introPlay').textContent=playing?'Pausar':'Continuar';$('introEnter').textContent=booting?(ready()?'Entrar no jogo':'Pular abertura'):'Voltar ao menu';progress()}
 function progress(){const pct=Math.min(100,(index+elapsed/duration)/card.length*100);$('introProgress').style.width=pct+'%';$('introProgress').setAttribute('aria-valuenow',Math.round(pct))}
 function jump(i){index=Math.max(0,Math.min(card.length-1,i));elapsed=0;last=performance.now();draw()}
 function stop(){opening=false;clearInterval(timer);timer=null;clearInterval(waitT);waitT=null;playing=false;$('cityIntro').hidden=true;$('cityIntro').classList.remove('wait88');
  if(booting){booting=false;try{sessionStorage.setItem('canoas_intro87','1')}catch{}const L=$('load');if(L){L.classList.add('boot87-world');const t=$('loadT');if(t&&!ready())t.textContent='Quase pronto · terminando o mapa 3D…'}}
  else $('introReplay').focus({preventScroll:true});
 }
 function finish(){if(!booting||ready()){stop();return}clearInterval(timer);timer=null;playing=false;$('cityIntro').classList.add('wait88');$('introLine').textContent='Preparando as ruas de Canoas… o jogo abre sozinho em instantes.';draw();$('introLine').textContent='Preparando as ruas de Canoas… o jogo abre sozinho em instantes.';waitT=setInterval(()=>{if(ready())stop()},150)}
 addEventListener('world87',()=>{if(!$('cityIntro').hidden)draw()});
 function toggle(){playing=!playing;last=performance.now();draw()}
 async function start(){if(opening||!$('cityIntro').hidden)return;opening=true;if(booting)$('loadT').textContent='Carregando imagens da abertura…';
  await Promise.race([Promise.allSettled(shots.map(s=>{let img=new Image;img.src=s.dataset.src;return img.decode().then(()=>s.style.backgroundImage='url("'+s.dataset.src+'")')})),new Promise(r=>setTimeout(r,4500))]);
  if(!opening)return;shots.forEach(s=>{if(!s.style.backgroundImage)s.style.backgroundImage='url("'+s.dataset.src+'")'});opening=false;index=0;elapsed=0;playing=true;last=performance.now();$('cityIntro').hidden=false;draw();$('introSkip').focus({preventScroll:true});
  timer=setInterval(()=>{let now=performance.now(),dt=Math.min(900,now-last);last=now;if(!playing||document.hidden)return;elapsed+=dt;if(elapsed>=duration){if(index<card.length-1)jump(index+1);else finish()}else progress()},40);
 }
 $('introDots').innerHTML=card.map((_,i)=>'<button aria-label="Cena '+(i+1)+'"></button>').join('');
 [...$('introDots').children].forEach((el,i)=>el.onclick=()=>jump(i));
 $('introPrev').onclick=()=>jump(index-1);$('introNext').onclick=()=>jump(index+1);$('introPlay').onclick=toggle;$('introEnter').onclick=stop;$('introSkip').onclick=stop;
 $('introReplay').onclick=start;
 window.__intro87={start,stop,step:n=>jump(index+n),toggle,stage:()=>booting?'opening':'world',duration,cards:card.length};
 addEventListener('keydown',e=>{if($('cityIntro').hidden)return;if(e.code==='Escape'||e.code==='Enter'){stop();e.preventDefault()}else if(e.code==='ArrowLeft'||e.code==='ArrowRight'){jump(index+(e.code==='ArrowRight'?1:-1));e.preventDefault()}else if(e.code==='Space'&&!e.target.matches?.('button')){toggle();e.preventDefault()}e.stopImmediatePropagation()},true);
 if(saved()){booting=false;$('loadT').textContent='Preparando o mapa 3D…';$('load').classList.add('boot87-world')}else start();
})();
