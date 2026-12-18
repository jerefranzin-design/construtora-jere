import iFab from 'lucide-static/icons/factory.svg?raw';
import iPre from 'lucide-static/icons/building-2.svg?raw';
import iCasa from 'lucide-static/icons/house.svg?raw';
import iProj from 'lucide-static/icons/drafting-compass.svg?raw';
import iCons from 'lucide-static/icons/clipboard-check.svg?raw';
import '@fontsource-variable/onest';
import './style.css';
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
$('#ano').textContent=new Date().getFullYear();
$('#alerta button').onclick=()=>$('#alerta').remove();
const OBRA=['Demolições, ampliações e reformas','Lajes e alvenarias','Impermeabilização','Fundações e estruturas (infra e superestrutura)','Muros de arrimo','Piscinas, coberturas e revestimentos'];
const S=[
['Obras industriais','',['Construções industriais em geral','Galpões e pisos industriais','Bases de máquinas','Estações de tratamento de água e esgoto','Recuperação e restauração de estruturas de concreto','Muros de arrimo, barragens e captações','Câmaras frias e túneis de resfriamento','Pipe-rack e estruturas de suporte']],
['Obras comerciais','',['Construções comerciais em geral',...OBRA]],
['Casas e reformas','',['Construções residenciais em geral',...OBRA]],
['Topografia','',['Levantamento planialtimétrico cadastral','Estudos de viabilidade e custos','Georreferenciamento','Retificação, unificação, usucapião e legalização de áreas','Alinhamento de máquinas','Demarcação de obras']],
['Projetos','',['Projetos estruturais, executivos e arquitetônicos','Projetos no padrão da prefeitura','Estudos hídricos e hidrológicos','Cetesb','Outorgas no DAEE','Avaliação de terrenos e edificações']],
['Consultoria','Nossa equipe atende empresas em todo o Brasil no planejamento, nas técnicas, nos processos e na execução de projetos de construção civil.',[]]];
document.documentElement.classList.add('js');if(self!==top)document.documentElement.classList.add('embutido');
const iTopo='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="10" height="7" rx="1.5"/><circle cx="12" cy="6.5" r="1.6"/><path d="M17 5.5h3v2h-3M9 12.5h6M12 10v2.5M10.5 12.5 5 22M13.5 12.5 19 22M12 12.5V22"/></svg>';
const ICONES=[iFab,iPre,iCasa,iTopo,iProj,iCons];
let noite=null;
$('.cartoes').innerHTML=S.map(([t,d,l],i)=>`<article class="cartao rev" style="--i:${i}"><span class="ico" aria-hidden="true">${ICONES[i]}</span><h3>${t}</h3>${d?`<p>${d}</p>`:''}${l.length?`<ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}<a href="#contato" data-a="${i}" aria-label="Pedir orçamento: ${t}">Pedir orçamento</a></article>`).join('');
$$('[data-a]').forEach(a=>a.addEventListener('click',()=>{$('#pedido').assunto.selectedIndex=+a.dataset.a}));
// Enquanto não há servidor de envio, abre o programa de e-mail do visitante com a mensagem pronta.
$('#pedido').onsubmit=e=>{e.preventDefault();const f=e.target;location.href='mailto:contato@construtorajeremias.com.br?subject='+encodeURIComponent('Site: '+f.assunto.value)+'&body='+encodeURIComponent(`Nome: ${f.nome.value}\nE-mail: ${f.email.value}\n\n${f.mensagem.value}`);f.querySelector('[role=status]').textContent='Seu e-mail deve abrir com a mensagem pronta. Se não abrir, ligue para (19) 3807-3394.'};
const fr=$('.frase');fr.innerHTML=fr.textContent.split(' ').map((w,i)=>`<span style="--i:${i}">${w}</span>`).join(' ');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('viu');io.unobserve(e.target)}}),{threshold:.08});$$('.rev,.frase').forEach(e=>io.observe(e));
const vis={};const vo=new IntersectionObserver(es=>es.forEach(async e=>{const k=e.target.className.split(' ')[0];vis[k]=e.isIntersecting;if(!e.isIntersecting||calmo)return;
  try{if(k==='contato'&&!noite){noite={render(){},resize(){}};const {criarCena}=await import('./cena.js');noite=criarCena(e.target.querySelector('canvas'),true)}}catch(x){console.warn(x)}}),{rootMargin:'150px'});
vo.observe($('.contato'));
let cena=null;const secao=$('.cena'),palco=$('.palco'),passos=$$('.passo'),marcas=$$('.regua li'),topo=$('.topo');
async function iniciar(){if(calmo){document.documentElement.classList.add('sem3d');return}
  try{const{criarCena}=await import('./cena.js');cena=criarCena(palco.querySelector('canvas'))}catch(e){console.warn('3D indisponível',e);document.documentElement.classList.add('sem3d')}}
iniciar();
let mx=0,my=0,cx=0,cy=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1});
addEventListener('resize',()=>{cena?.resize();noite?.resize()});
let p=0,ang=0,vel=0,ys=scrollY,yb=90,ult=performance.now(),atual=0;
const linha=$('.prumo line'),bob=$('.prumo g');
function quadro(agora){const dt=Math.min(.04,(agora-ult)/1000);ult=agora;const vh=innerHeight,y=scrollY;
  const rc=secao.getBoundingClientRect();let claro=false;
  const alvo=Math.min(5,Math.max(0,-rc.top/(rc.height-vh||1)*5));
  if(cena){p+=(alvo-p)*(1-Math.exp(-dt*7));cx+=(mx-cx)*.05;cy+=(my-cy)*.05;
    if(rc.bottom>0){claro=cena.render(p,agora/1000,cx,cy);palco.classList.toggle('claro',claro);
      const n=Math.min(4,Math.floor(p));if(n!==atual){atual=n;passos.forEach((e,i)=>{e.classList.toggle('ativo',i===n);e.classList.toggle('antes',i<n)})}
      marcas.forEach((m,i)=>{m.classList.toggle('on',i===n);m.style.setProperty('--f',Math.min(1,Math.max(0,p-i)))})}}
  topo.classList.toggle('claro',claro);topo.classList.toggle('solido',rc.bottom<150);$('.prumo').classList.toggle('fora',rc.bottom<vh*.9);if(vis.contato)noite?.render(5,agora/1000,cx,cy);
  if(!calmo){
    const dy=y-ys;ys=y;vel+=(-38*ang-2.1*vel)*dt+Math.max(-.12,Math.min(.12,dy*.0022));ang=Math.max(-.22,Math.min(.22,ang+vel*dt));
    const t=alvo/5;yb+=((130+t*vh*.35)-yb)*(1-Math.exp(-dt*5));
    const lw=innerWidth<800,x0=lw?22:95,k=lw?.1:1,x=x0-Math.sin(ang)*Math.min(yb,200)*k,yy=yb*Math.cos(ang*.3);
    linha.setAttribute('x1',x0);linha.setAttribute('y1',0);linha.setAttribute('x2',x);linha.setAttribute('y2',yy);bob.setAttribute('transform',`translate(${x} ${yy}) rotate(${ang*57*k}) scale(${lw?.6:1})`)}
  requestAnimationFrame(quadro)}
requestAnimationFrame(quadro);
