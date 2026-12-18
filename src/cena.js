import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const c01=x=>Math.min(1,Math.max(0,x)), out=x=>1-Math.pow(1-x,4), V=(x,y,z)=>new T.Vector3(x,y,z);
const faixa=(p,a,b)=>c01((p-a)/(b-a));
function barra(a,b,t){const d=b.clone().sub(a),g=new T.BoxGeometry(t,d.length(),t);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));g.translate(...a.clone().add(b).multiplyScalar(.5).toArray());return g}
const N=8,DX=6,L=(N-1)*DX,W=22,H=8.5;
export function criarCena(canvas,noite=false){
  const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio,1.75));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.ACESFilmicToneMapping;
  const s=new T.Scene(),escuro=new T.Color('#003e54'),claro=new T.Color('#dfe7e8'),bg=new T.Color();s.background=bg;s.fog=new T.Fog(bg,110,210);
  const cam=new T.PerspectiveCamera(32,1,.1,300);
  const ceu=new T.HemisphereLight('#e8f6ff','#8a9a98',1.6);s.add(ceu);
  const sol=new T.DirectionalLight('#fff0d0',3);sol.position.set(-28,42,30);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-45,right:45,top:40,bottom:-40,far:130});sol.shadow.bias=-.0006;sol.shadow.normalBias=.05;s.add(sol);
  const conc=new T.MeshStandardMaterial({color:'#b5bab8',roughness:.9}),aco=new T.MeshStandardMaterial({color:'#5fa9c4',roughness:.45,metalness:.3}),amar=new T.MeshStandardMaterial({color:'#ffc400',roughness:.5}),bloco=new T.MeshStandardMaterial({color:'#17627c',roughness:.9}),chapa=new T.MeshStandardMaterial({color:'#f3f5f3',roughness:.55,side:T.DoubleSide}),vidro=new T.MeshStandardMaterial(noite?{color:'#ffc766',emissive:'#ffa62b',emissiveIntensity:1.5}:{color:'#5d9db3',roughness:.12,metalness:.45}),portao=new T.MeshStandardMaterial({color:'#9fb0b5',roughness:.5,metalness:.3}),patio=new T.MeshStandardMaterial({color:noite?'#33454d':'#c3cbcb',roughness:1}),telha=new T.MeshStandardMaterial({color:'#0a5069',roughness:.5,metalness:.25,side:T.DoubleSide});
  // terreno: curvas de nível
  const relevo=(x,z)=>(Math.sin(x*.085+1)*Math.cos(z*.1)+.55*Math.sin(x*.05-z*.13+2))*3.2;
  const pts=[];const niveis=[];
  const G=130,step=1.25;for(let lv=-4.4;lv<=4.6;lv+=.45){for(let x=-G/2;x<G/2;x+=step)for(let z=-G/2;z<G/2;z+=step){const q=[[x,z],[x+step,z],[x+step,z+step],[x,z+step]],h=q.map(a=>relevo(...a)),cut=[];for(let i=0;i<4;i++){const j=(i+1)%4;if((h[i]<lv)!==(h[j]<lv)){const t=(lv-h[i])/(h[j]-h[i]);cut.push([q[i][0]+(q[j][0]-q[i][0])*t,q[i][1]+(q[j][1]-q[i][1])*t])}}if(cut.length>=2)for(const a of cut.slice(0,2)){pts.push(a[0],0,a[1]);niveis.push(lv)}}}
  const tg=new T.BufferGeometry();tg.setAttribute('position',new T.Float32BufferAttribute(pts,3));tg.setAttribute('nv',new T.Float32BufferAttribute(niveis,1));
  const tm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{f:{value:0},t:{value:0},o:{value:1}},vertexShader:`attribute float nv;varying float v,d;uniform float f;void main(){v=nv;vec3 p=position;d=length(p.xz);p.y=nv*(1.-f);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`varying float v,d;uniform float t,o;void main(){float s=smoothstep(2.5,0.,abs(d-mod(t*13.,85.)));vec3 c=mix(vec3(.42,.69,.77),vec3(1.,.8,0.),s);gl_FragColor=vec4(c,(.4+s*.6+(v+4.)*.035)*o*smoothstep(66.,32.,d));}`});
  const terreno=new T.LineSegments(tg,tm);terreno.frustumCulled=false;s.add(terreno);
  const chao=new T.Mesh(new T.PlaneGeometry(400,400),new T.ShadowMaterial({opacity:0}));chao.rotation.x=-Math.PI/2;chao.position.y=-.03;chao.receiveShadow=true;s.add(chao);
  // peças animadas: entram entre a e b
  const pecas=[];const add=(g,m,a,b,tipo)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;s.add(o);pecas.push({o,a,b,tipo});return o};
  const X=i=>-L/2+i*DX,pico=H+3,yT=z=>pico-Math.abs(z)/(W/2)*2.2;
  const linhas=[];const ln=(a,b)=>linhas.push(a.x,a.y,a.z,b.x,b.y,b.z);
  const piso=new T.BoxGeometry(L+3,.35,W+3);piso.translate(0,.175,0);add(piso,conc,2.25,2.75,'piso');
  for(let i=0;i<N;i++){const k=i/N;
    for(const z of[-W/2,W/2]){
      const sap=new T.BoxGeometry(2,1,2);sap.translate(X(i),.2,z);add(sap,conc,2+k*.4,2.3+k*.4,'sobe');
      const pil=new T.BoxGeometry(.75,H,.75);pil.translate(0,H/2,0);const con=new T.BoxGeometry(.6,.6,1.2);con.translate(0,H*.68,-Math.sign(z)*.6);const pg=mergeGeometries([pil,con]);const o=add(pg,conc,2.75+k*.4,3.1+k*.4,'cresce');o.position.set(X(i),.3,z);
      ln(V(X(i),0,z),V(X(i),H,z));}
    const bs=[],n=12;for(let j=0;j<n;j++){const z0=-W/2+W*j/n,z1=-W/2+W*(j+1)/n,A=V(X(i),yT(z0)+.3,z0),B=V(X(i),yT(z1)+.3,z1),C=V(X(i),H+.4,z0),D=V(X(i),H+.4,z1);bs.push(barra(A,B,.2),barra(C,D,.2),barra(C,A,.12),barra(j<n/2?C:A,j<n/2?B:D,.12))}
    add(mergeGeometries(bs),aco,3.15+k*.35,3.5+k*.35,'desce');
    ln(V(X(i),H,-W/2),V(X(i),pico,0));ln(V(X(i),pico,0),V(X(i),H,W/2));ln(V(X(i),H,-W/2),V(X(i),H,W/2));
    if(i<N-1){for(const z of[-W/2,W/2]){const vg=new T.BoxGeometry(DX-.75,.7,.5);vg.translate(X(i)+DX/2,H-.3,z);add(vg,conc,3.1+k*.35,3.4+k*.35,'desce');
        const tr=new T.BoxGeometry(DX,.45,.35);tr.translate(X(i)+DX/2,H*.68+.85,z-Math.sign(z)*.85);add(tr,amar,3.25+k*.35,3.55+k*.35,'desce');
        const w=new T.BoxGeometry(DX-.75,3.6,.4);const oo=add(w,bloco,3.75+k*.25,4+k*.25,'cresce');w.translate(0,1.8,0);oo.position.set(X(i)+DX/2,.35,z);}
      for(const q of[-1,1]){const a=V(0,pico+.45,0),b=V(0,yT(W/2)+.4,q*(W/2+1.2));const tg2=new T.BufferGeometry();const v=[],id=[];const m=24;for(let j=0;j<=m;j++){const x=X(i)+DX*j/m+(i===0&&j===0?-1.3:0)+(i===N-2&&j===m?1.3:0),hh=(j%2)*.1;v.push(x,a.y+hh,0,x,b.y+hh,b.z);if(j<m){const e=j*2;id.push(e,e+1,e+2,e+1,e+3,e+2)}}tg2.setAttribute('position',new T.Float32BufferAttribute(v,3));tg2.setIndex(id);const tf=tg2.toNonIndexed();tf.computeVertexNormals();add(tf,telha,3.95+k*.35,4.25+k*.35,'desce');}
      ln(V(X(i),pico,0),V(X(i+1),pico,0));for(const z of[-W/2,W/2]){ln(V(X(i),H,z),V(X(i+1),H,z));ln(V(X(i),0,z),V(X(i+1),0,z))}}
  }
  ln(V(X(0),0,-W/2),V(X(0),0,W/2));ln(V(X(N-1),0,-W/2),V(X(N-1),0,W/2));
  // fechamento e acabamento
  const ondulada=(x0,x1,y0,y1,z)=>{const g=new T.BufferGeometry(),v=[],id=[],m=Math.round((x1-x0)*3);for(let j=0;j<=m;j++){const x=x0+(x1-x0)*j/m,q=z+Math.sign(z)*(j%2)*.09;v.push(x,y0,q,x,y1,q);if(j<m){const e=j*2;id.push(e,e+1,e+2,e+1,e+3,e+2)}}g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(id);const f=g.toNonIndexed();f.computeVertexNormals();return f};
  const cx=(w,h,d,x,y,z)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);return g};
  for(const z of[-W/2,W/2]){const sz=Math.sign(z),ze=z+sz*.45;
    for(let i=0;i<N-1;i++){const k=i/N,a=X(i)-(i===0?.55:0),b=X(i+1)+(i===N-2?.55:0);
      add(ondulada(a,b,3.95,5.7,ze),chapa,4.02+k*.25,4.28+k*.25,'desce');add(ondulada(a,b,7.1,9.45,ze),chapa,4.06+k*.25,4.32+k*.25,'desce');
      add(cx(DX-.3,1.4,.12,X(i)+DX/2,6.4,ze),vidro,4.25+k*.25,4.5+k*.25,'desce');
      add(mergeGeometries([cx(.3,1.4,.2,X(i),6.4,ze),cx(.1,1.4,.2,X(i)+2,6.4,ze),cx(.1,1.4,.2,X(i)+4,6.4,ze)]),telha,4.25+k*.25,4.5+k*.25,'desce')}
    add(cx(L+2.4,.3,.35,0,9.45,z+sz*1.25),telha,4.5,4.7,'desce');
    add(cx(L+1.2,.22,.3,0,7.15,ze+sz*.06),amar,4.5,4.7,'desce');
    const tubos=[];for(let i=0;i<N;i+=N-1)tubos.push(cx(.2,9.2,.2,X(i),4.8,ze+sz*.25));add(mergeGeometries(tubos),telha,4.5,4.7,'cresce')}
  for(const q of[-1,1]){const xe=q*(L/2+.5);
    const sh=new T.Shape();[[-11.45,3.95],[-3.6,3.95],[-3.6,6],[3.6,6],[3.6,3.95],[11.45,3.95],[11.45,9.8],[0,11.9],[-11.45,9.8]].forEach((v,i)=>i?sh.lineTo(...v):sh.moveTo(...v));
    const g=new T.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:false});g.rotateY(Math.PI/2);g.translate(xe-.08,0,0);add(g,chapa,4.2,4.45,'desce');
    add(mergeGeometries([cx(.4,3.6,7.6,xe,2.15,-7.4),cx(.4,3.6,7.6,xe,2.15,7.4)]),bloco,4.1,4.35,'cresce');
    add(mergeGeometries([cx(.5,5.9,.35,xe+q*.1,3,-3.6),cx(.5,5.9,.35,xe+q*.1,3,3.6),cx(.5,.4,7.55,xe+q*.1,6,0)]),amar,4.4,4.6,'desce');
    const lam=[],ab=noite&&q<0?4.1:.35;for(let y=ab;y<5.9;y+=.3)lam.push(cx(.14,.25,7,xe,y+.12,0));add(mergeGeometries(lam),portao,4.5,4.72,'desce');
    const jan=[];for(const z of[-8.2,-5.4,5.4,8.2])jan.push(cx(.14,1.4,2.1,xe+q*.1,6.4,z));add(mergeGeometries(jan),vidro,4.45,4.65,'desce');
    const aro=new T.TorusGeometry(1.15,.14,10,48);aro.rotateY(Math.PI/2);aro.translate(xe+q*.2,8.7,0);
    const ps=new T.Shape();[[-.3,1],[.3,1],[.3,.45],[.6,0],[0,-1],[-.6,0],[-.3,.45]].forEach((v,i)=>i?ps.lineTo(...v):ps.moveTo(...v));const pg=new T.ExtrudeGeometry(ps,{depth:.14,bevelEnabled:false});pg.rotateY(Math.PI/2);pg.translate(xe+q*.2-.07,8.7,0);
    add(aro,amar,4.6,4.8,'desce');add(pg,amar,4.6,4.8,'desce')}
  add(cx(L+3,.3,1.3,0,12,0),telha,4.5,4.7,'desce');
  add(cx(L+6,.12,W+6,0,.02,0),patio,4.3,4.6,'piso');
  // cotas
  const cz=W/2+5;ln(V(-L/2,0,cz),V(L/2,0,cz));for(let i=0;i<N;i++){ln(V(X(i),0,cz-1),V(X(i),0,cz+1));ln(V(X(i)-.4,0,cz+.4),V(X(i)+.4,0,cz-.4))}
  const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(linhas,3));const lm=new T.LineBasicMaterial({color:'#ffcc00',transparent:true});const plan=new T.LineSegments(lg,lm);s.add(plan);
  if(noite){s.fog.near=400;s.fog.far=500;ceu.color.set('#5f9dbb');ceu.groundColor.set('#06202c');ceu.intensity=.8;sol.color.set('#8fc7e6');sol.intensity=1.1;
    for(let i=0;i<3;i++){const l=new T.PointLight('#ffb84d',300,30,1.7);l.position.set(X(i*2+1),5.5,0);s.add(l)}
    const f=new T.PointLight('#ffb84d',260,22,1.6);f.position.set(-L/2-4,4.5,0);s.add(f);for(const x of[-14,0,14]){const l=new T.PointLight('#ffc879',70,15,1.7);l.position.set(x,5.6,W/2+3);s.add(l)}telha.color.set('#2c7c98');}
  let w=0,h=0,mob=false;
  const resize=()=>{w=canvas.clientWidth;h=canvas.clientHeight;mob=w<800;r.setSize(w,h,false);cam.aspect=w/h;cam.fov=mob?46:32;
    if(noite)cam.clearViewOffset();else if(mob)cam.setViewOffset(w,h,0,h*.15,w,h);else cam.setViewOffset(w,h,-w*.17,h*.13,w,h);cam.updateProjectionMatrix()};
  resize();
  return{resize,render(p,t,mx,my){ // p: 0..5
    const cl=faixa(p,3.8,4.02);if(noite)bg.set('#031a25');else bg.lerpColors(escuro,claro,cl);s.fog.color.copy(bg);
    tm.uniforms.f.value=out(faixa(p,.75,1.6));tm.uniforms.t.value=t;tm.uniforms.o.value=1-.75*faixa(p,1.5,2.2)-.25*cl;terreno.visible=tm.uniforms.o.value>.01;
    chao.material.opacity=.12+.16*cl;chao.visible=p>1.9;
    lg.setDrawRange(0,2*Math.floor(faixa(p,.85,1.8)*linhas.length/6));lm.opacity=1-faixa(p,3.2,3.9);plan.visible=p>.85&&lm.opacity>.01;
    for(const{o,a,b,tipo}of pecas){const k=out(faixa(p,a,b));o.visible=k>0;if(!o.visible)continue;if(tipo==='cresce')o.scale.y=Math.max(k,.001);else if(tipo==='desce')o.position.y=(1-k)*16;else if(tipo==='sobe')o.position.y=(k-1)*2;else o.scale.x=Math.max(k,.001)}
    const e=p/5,ang=(noite?-.62+Math.sin(t*.12)*.22:.95-e*1.5)+mx*.05,d=noite?(mob?w<600?90:68:66):(mob?w<600?150:120:104)-Math.sin(Math.min(1,e)*Math.PI)*5,y=44-e*19+my*1.5;
    cam.position.set(Math.sin(ang)*d,y,Math.cos(ang)*d);cam.lookAt(0,3.6,0);r.render(s,cam);
    return cl>.5}}
}
