import './main.js';
import './visual.css';
import capacete from 'lucide-static/icons/hard-hat.svg?raw';
import cilindro from 'lucide-static/icons/cylinder.svg?raw';
import altura from 'lucide-static/icons/arrow-up-from-line.svg?raw';
import alvo from 'lucide-static/icons/target.svg?raw';
import gema from 'lucide-static/icons/gem.svg?raw';
import folha from 'lucide-static/icons/leaf.svg?raw';
const $$=q=>[...document.querySelectorAll(q)],calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ico=s=>`<span class="ico" aria-hidden="true">${s}</span>`;
$$('.trio article').forEach((e,i)=>e.insertAdjacentHTML('afterbegin',ico([alvo,gema,folha][i])));
$$('.nrs dl>div').forEach((e,i)=>e.insertAdjacentHTML('afterbegin',ico([capacete,cilindro,altura][i])));
// curvas de nível ao fundo
function curvas(cor,sem){const W=1600,H=1100,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.strokeStyle=cor;g.lineWidth=1.3;
  const f=(x,y)=>Math.sin(x*.0042+sem)*Math.cos(y*.005+sem*2)+.55*Math.sin(x*.0026-y*.0062+sem)+.25*Math.cos(x*.009+y*.004),s=8;g.beginPath();
  for(let lv=-1.6;lv<1.7;lv+=.16)for(let x=0;x<W;x+=s)for(let y=0;y<H;y+=s){const q=[[x,y],[x+s,y],[x+s,y+s],[x,y+s]],h=q.map(a=>f(...a)),p=[];for(let i=0;i<4;i++){const j=(i+1)%4;if((h[i]<lv)!==(h[j]<lv)){const t=(lv-h[i])/(h[j]-h[i]);p.push([q[i][0]+(q[j][0]-q[i][0])*t,q[i][1]+(q[j][1]-q[i][1])*t])}}if(p.length>1){g.moveTo(...p[0]);g.lineTo(...p[1])}}
  g.stroke();return `url(${c.toDataURL()})`}
for(const[q,cor,n]of[['.numeros','rgba(255,255,255,.13)',1],['.servicos','rgba(0,62,84,.10)',3],['.empresa','rgba(0,62,84,.08)',5]])document.querySelector(q).style.backgroundImage=curvas(cor,n);
// corte técnico no cartão de obras industriais
let d='';const X=i=>60+i*90;for(let i=0;i<8;i++){d+=`M${X(i)} 190V90`;if(i<7)d+=`M${X(i)} 90L${X(i)+45} 62L${X(i+1)} 90M${X(i)+45} 62V90`}
const cota=[...Array(8)].map((_,i)=>`M${X(i)} 212V226M${X(i)-5} 224L${X(i)+5} 214`).join('');
document.querySelector('.cartao:first-child>a').insertAdjacentHTML('beforebegin',`<svg class="corte" viewBox="0 0 750 240" aria-hidden="true"><path pathLength="1" d="M30 190H720M60 90H690M60 62H690${d}"/><path pathLength="1" class="y" d="M60 120H690M60 219H690${cota}"/></svg>`);
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add('viu');const b=e.target;if(b.dataset.n&&!calmo){const t0=performance.now(),n=+b.dataset.n;(function q(t){const k=Math.min(1,Math.max(0,(t-t0)/1400));b.textContent=(b.dataset.pre||'')+Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(q)})(t0)}}),{threshold:.3});
$$('[data-n],.corte').forEach(e=>io.observe(e));
let w='';for(let l=0;l<3;l++)for(let c=0;c<5;c++)w+=`M${72+c*56} ${48+l*44}h32v26h-32z`;
document.querySelector('.cartao:nth-child(2)>a').insertAdjacentHTML('beforebegin',`<svg class="corte fachada" viewBox="0 0 400 240" aria-hidden="true"><path pathLength="1" d="M20 220H380M50 220V26H350V220M50 178H350M40 26H360${w}M76 220v-30h70v30M254 220v-30h70v30"/><path pathLength="1" class="y" d="M172 220v-34h56v34M200 220v-34"/></svg>`);
io.observe(document.querySelector('.fachada'));
