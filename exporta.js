// BAIXAR: desenha a formação em canvas e gera JPEG, PDF, GIF e MP4 no próprio navegador.
// app.js entrega o modelo (jogadores e posições); aqui ficam só o desenho e os formatos.
const EXPORTA=(()=>{
const LARG=1080,ALT=1350,TOPO=140,COND='"Saira Condensed","Arial Narrow",sans-serif',TXT='Saira,system-ui,sans-serif';
const PARA=1.7,ANDA=1.2; // segundos parado em cada fase e andando entre elas
const tela=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
const respira=()=>new Promise(r=>{const m=new MessageChannel;m.port1.onmessage=r;m.port2.postMessage(0)});

// ---- imagens
const fotos=new Map;
const pegaFoto=u=>{if(!u)return null;if(!fotos.has(u))fotos.set(u,fetch(u,{referrerPolicy:"no-referrer"}).then(r=>r.ok?r.blob():Promise.reject()).then(b=>createImageBitmap(b)).catch(()=>{fotos.delete(u);return null}));return fotos.get(u)};
const pegaBandeira=d=>d?new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src="data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20" width="120" height="80">${d}</svg>`)}):null;

// ---- carta
const CW=118,CH=204,M=20;let ESC=2; // tamanho da carta, margem e resolução
function caixa(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
function cabe(g,t,w){if(g.measureText(t).width<=w)return t;while(t.length>1&&g.measureText(t+"…").width>w)t=t.slice(0,-1);return t.trimEnd()+"…"}
async function carta(j){const c=tela((CW+M*2)*ESC,(CH+M*2)*ESC),g=c.getContext("2d");g.scale(ESC,ESC);g.translate(M,M);g.textBaseline="middle";const alt=168;
 if(j.vazio){caixa(g,1,1,CW-2,alt-2,12);g.fillStyle="#0c0c0d99";g.fill();g.setLineDash([8,6]);g.lineWidth=3;g.strokeStyle="#fff";g.stroke();g.setLineDash([]);g.fillStyle="#fff";g.textAlign="center";g.font=`600 22px ${TXT}`;g.fillText("Vaga",CW/2,alt/2)}
 else if(j.bon){const dw=64,dh=148,im=await new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src="data:image/svg+xml,"+encodeURIComponent(j.bon.replace("<svg ",`<svg xmlns="http://www.w3.org/2000/svg" width="${dw*ESC}" height="${dh*ESC}" `))}),y=alt-30-dh;
  if(im){g.imageSmoothingEnabled=false;g.drawImage(im,(CW-dw)/2,y,dw,dh);g.imageSmoothingEnabled=true}
  g.font=`700 19px ${COND}`;g.textAlign="center";const t=j.n+"  "+j.nome,w=Math.min(CW+30,g.measureText(t).width+16);g.save();g.shadowColor="#0008";g.shadowBlur=8;g.shadowOffsetY=3;caixa(g,(CW-w)/2,alt-28,w,26,6);g.fillStyle=j.alvo?"#f6f5f2":"#0c0c0d";g.fill();g.restore();g.fillStyle=j.alvo?"#111":"#fff";g.fillText(cabe(g,t,w-10),CW/2,alt-14);
  if(j.bn){g.font=`800 20px ${COND}`;const bw=34;caixa(g,CW/2+dw/2-8,y-2,bw,28,14);g.fillStyle="#4cc67c";g.fill();g.fillStyle="#08130c";g.fillText("+"+j.bn,CW/2+dw/2-8+bw/2,y+13)}}
 else{const[ft,bd]=await Promise.all([pegaFoto(j.foto),pegaBandeira(j.fl)]),fundo=j.alvo?"#f6f5f2":"#0c0c0d",tx=j.alvo?"#111":"#fff",faixa=j.tj||j.base?22:0;
  g.save();g.shadowColor="#0009";g.shadowBlur=14*ESC;g.shadowOffsetY=7*ESC;caixa(g,0,0,CW,alt,12);g.fillStyle=fundo;g.fill();g.restore();
  g.save();caixa(g,0,0,CW,alt,12);g.clip();
  if(bd)g.drawImage(bd,7,8,24,16);
  g.fillStyle=tx;g.font=`700 17px ${COND}`;g.textAlign="left";g.fillText(j.sig,bd?35:8,17);
  g.font=`800 25px ${COND}`;g.textAlign="right";g.fillText(j.n,CW-8,17);
  const fy=31,fh=alt-31-30-faixa,l=(a,b,cor)=>{g.fillStyle=cor;g.beginPath();g.moveTo(a,fy);g.lineTo(b,fy);g.lineTo(b-fh*.7,fy+fh);g.lineTo(a-fh*.7,fy+fh);g.fill()};
  g.save();g.beginPath();g.rect(0,fy,CW,fh);g.clip();l(CW*.72,CW*1.15,j.alvo?"#e4202f":"#f6f5f2");
  if(ft){const k=fh/ft.height,w=ft.width*k;g.imageSmoothingQuality="high";g.drawImage(ft,(CW-w)/2,fy,w,fh)}
  else{g.fillStyle="#262629";g.fillRect(CW*.18,fy,CW*.64,fh);g.fillStyle="#fff";g.textAlign="center";g.font=`800 38px ${COND}`;g.fillText(j.ini,CW/2,fy+fh/2)}
  g.restore();
  if(faixa){g.fillStyle=j.tj?"#e4202f":"#f6f5f2";g.fillRect(0,fy+fh,CW,faixa);if(!j.tj){g.fillStyle="#e4202f";g.fillRect(0,fy+fh,CW,3)}g.fillStyle=j.tj?"#fff":"#111";g.textAlign="center";g.font=`700 16px ${COND}`;g.fillText(j.tj||"Base",CW/2,fy+fh+faixa/2+1)}
  g.fillStyle=tx;g.textAlign="center";g.font=`700 21px ${COND}`;g.fillText(cabe(g,j.nome,CW-8),CW/2,alt-15);g.restore();
  if(j.bn){g.textAlign="center";g.font=`800 20px ${COND}`;const w=34;caixa(g,CW-18,27,w,28,14);g.fillStyle="#4cc67c";g.fill();g.fillStyle="#08130c";g.fillText("+"+j.bn,CW-18+w/2,42)}}
 g.font=`700 18px ${COND}`;g.textAlign="center";const r=j.f+(j.vazio?"":["","  ≈","  !"][j.e]),w=g.measureText(r).width+18;caixa(g,(CW-w)/2,alt+6,w,26,6);g.fillStyle=["#0c0c0dcc","#f3bd3c","#e4202f"][j.vazio?0:j.e];g.fill();g.fillStyle=j.e===1&&!j.vazio?"#111":"#fff";g.fillText(r,CW/2,alt+20);return c}

// ---- cena
async function prepara(m,cenas,reservas,esc){ESC=esc||2;
 await Promise.all(["800 40px "+COND,"700 20px "+COND,"600 20px Saira","500 20px Saira"].map(f=>document.fonts.load(f).catch(()=>0)));
 const cartas=await Promise.all(m.jog.map(carta)),g0=tela(1,1).getContext("2d");let lin=[];
 if(reservas&&m.res.length){g0.font=`500 23px ${TXT}`;let a="Reservas: ";m.res.forEach((n,i)=>{const p=n+(i<m.res.length-1?", ":"");if(g0.measureText(a+p).width>LARG-80){lin.push(a.trimEnd());a=p}else a+=p});lin.push(a)}
 const pe=62+lin.length*33,H=ALT-TOPO-pe,K=.5,P=(x,y)=>{const s=1/(1+K*y/100),f=(1+K)/K*(1-s);return[LARG/2+(x-50)/100*LARG*.97*s,TOPO+H*.955-f*H*.84,s]};
 const fundo=tela(LARG*ESC,ALT*ESC),g=fundo.getContext("2d");g.scale(ESC,ESC);
 const pol=(a,fecha)=>{g.beginPath();a.forEach((q,i)=>{const[x,y]=P(...q);i?g.lineTo(x,y):g.moveTo(x,y)});if(fecha)g.closePath()};
 g.fillStyle="#0c0c0d";g.fillRect(0,0,LARG,ALT);g.save();g.beginPath();g.rect(0,TOPO,LARG,H);g.clip();g.fillStyle="#256b36";g.fillRect(0,TOPO,LARG,H);
 for(let i=0;i<10;i++){pol([[-40,i*10.6-3],[140,i*10.6-3],[140,i*10.6+7.6],[-40,i*10.6+7.6]],1);g.fillStyle=i%2?"#2c7a3f":"#256b36";g.fill()}
 const ty=P(50,103)[1]-TOPO;g.imageSmoothingEnabled=false;g.drawImage(PIXEL.arquibancada(180,Math.max(10,Math.round(ty/6))),0,TOPO,LARG,ty);g.imageSmoothingEnabled=true;
 g.strokeStyle="#fffd";g.lineWidth=3;g.lineJoin="round";const arc=(cx,cy,a,b)=>Array.from({length:41},(_,i)=>{const t=(a+(b-a)*i/40)*Math.PI/180;return[cx+13.5*Math.cos(t),cy+8.7*Math.sin(t)]});
 for(const a of[[[0,0],[100,0],[100,100],[0,100],[0,0]],[[0,50],[100,50]],arc(50,50,0,360),[[20,0],[20,16],[80,16],[80,0]],[[36,0],[36,5.5],[64,5.5],[64,0]],[[20,100],[20,84],[80,84],[80,100]],[[36,100],[36,94.5],[64,94.5],[64,100]],arc(50,10.5,39,141),arc(50,89.5,219,321)]){pol(a);g.stroke()}
 g.restore();
 // cabeçalho com a faixa diagonal e rodapé
 g.fillStyle="#f6f5f2";g.beginPath();g.moveTo(935,0);g.lineTo(1035,0);g.lineTo(970,TOPO);g.lineTo(870,TOPO);g.fill();
 g.textBaseline="middle";g.fillStyle="#f6f5f2";g.font=`800 66px ${COND}`;g.fillText("Vasco "+m.form,40,52);
 g.font=`500 23px ${TXT}`;lin.forEach((t,i)=>g.fillText(t,40,ALT-pe+30+i*33));
 g.fillStyle="#b9b7b2";g.font=`500 21px ${TXT}`;g.fillText("Prancheta do Vasco",40,ALT-30);g.textAlign="right";g.fillText(new Date().toLocaleDateString("pt-BR"),LARG-40,ALT-30);
 return{m,cenas,cartas,fundo,P,H}}

function linhas(g,A,c,a){if(a<=0||c.k==="base")return;const P=A.P;g.save();g.globalAlpha=a;g.beginPath();g.rect(0,TOPO,LARG,A.H);g.clip();g.lineJoin="round";
 if(c.k==="def"){g.strokeStyle="#f6f5f2";g.lineWidth=8;g.globalAlpha=a*.85;for(const l of c.blocos){g.beginPath();l.forEach((q,i)=>{const[x,y]=P(...q);i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}}
 else{if(c.lados){const mx=c.lados.indexOf(Math.max(...c.lados));c.lados.forEach((n,i)=>{const w=6+n*1.35,s=P([18,50,82][i],38),b=P([17,50,83][i],64),e=P([25,50,75][i],96);g.globalAlpha=a*(i===mx?.85:.3);g.strokeStyle=g.fillStyle=i===mx?"#e4202f":"#f6f5f2";g.lineWidth=w;g.beginPath();g.moveTo(s[0],s[1]);g.quadraticCurveTo(b[0],b[1],e[0],e[1]+w*.9);g.stroke();g.beginPath();g.moveTo(e[0]-w*1.05,e[1]+w*1.1);g.lineTo(e[0]+w*1.05,e[1]+w*1.1);g.lineTo(e[0],e[1]-w*.35);g.fill();})}
  g.globalAlpha=a;g.strokeStyle=g.fillStyle="#fff";g.lineWidth=3.5;g.lineCap="round";g.setLineDash([4,11]);
  for(const[o,d]of c.corre){const p=P(...o),q=P(...d);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();g.save();g.setLineDash([]);g.beginPath();g.arc(p[0],p[1],7,0,7);g.fill();g.restore()}}
 g.restore()}

// i, j: fases de saída e chegada; t: 0 a 1 entre elas; a: força das linhas
function quadro(g,A,{i,j,t,a}){const z=g.canvas.width/LARG;g.setTransform(1,0,0,1,0,0);g.imageSmoothingQuality="high";g.drawImage(A.fundo,0,0,g.canvas.width,g.canvas.height);g.setTransform(z,0,0,z,0,0);
 const ci=A.cenas[i],cj=A.cenas[j],c=t<.5?ci:cj;linhas(g,A,c,a);
 g.textBaseline="middle";g.textAlign="left";g.globalAlpha=i===j?1:Math.abs(t-.5)*2;g.fillStyle="#f6f5f2";g.font=`500 29px ${TXT}`;g.fillText(c.nome,40,105);g.globalAlpha=1;
 if(c.k==="of"&&c.lados&&a>0){g.globalAlpha=a;g.textAlign="center";g.font=`800 30px ${COND}`;c.lados.forEach((n,k)=>{const x=A.P([25,50,75][k],96)[0],y=TOPO+30;g.fillStyle="#0c0c0de6";caixa(g,x-34,y-19,68,38,8);g.fill();g.fillStyle="#fff";g.fillText(n+"%",x,y+1)});g.globalAlpha=1}
 A.m.jog.map((_,n)=>{const p=ci.pos[n],q=cj.pos[n];return{n,x:p[0]+(q[0]-p[0])*t,y:p[1]+(q[1]-p[1])*t}}).sort((p,q)=>q.y-p.y).forEach(({n,x,y})=>{const[px,py,s]=A.P(x,y),k=.5+.5*s;g.drawImage(A.cartas[n],px-(CW/2+M)*k,py-(CH*.62+M)*k,(CW+M*2)*k,(CH+M*2)*k)})}

// ---- tempo da animação
function roteiro(n,volta){const s=[];for(let i=0;i<n;i++){s.push({i,j:i,d:PARA});if(i<n-1)s.push({i,j:i+1,d:ANDA})}if(volta&&n>1)s.push({i:n-1,j:0,d:ANDA});return s}
const dura=s=>s.reduce((a,x)=>a+x.d,0),suave=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
function noTempo(s,t){for(const x of s){if(t<x.d||x===s.at(-1)){const u=Math.min(1,t/x.d);return x.i===x.j?{i:x.i,j:x.i,t:0,a:Math.min(1,t/.35)}:{i:x.i,j:x.j,t:suave(u),a:Math.max(0,1-t/.2)}}t-=x.d}}

// ---- JPEG e PDF
const jpeg=async(A,i)=>{const c=tela(LARG*ESC,ALT*ESC);quadro(c.getContext("2d"),A,{i,j:i,t:0,a:1});return new Promise((r,x)=>c.toBlob(b=>b?r(b):x(new Error("imagem")),"image/jpeg",.95))};
async function pdf(A,aviso){const enc=new TextEncoder,partes=[],pos=[];let tam=0;const poe=b=>{b=typeof b==="string"?enc.encode(b):b;partes.push(b);tam+=b.length},obj=(n,f)=>{pos[n]=tam;poe(n+" 0 obj\n");f();poe("\nendobj\n")},n=A.cenas.length,PW=595.28,PH=841.89,ih=PW*ALT/LARG;
 poe("%PDF-1.4\n");poe(new Uint8Array([37,226,227,207,211,10]));obj(1,()=>poe("<</Type/Catalog/Pages 2 0 R>>"));obj(2,()=>poe(`<</Type/Pages/Count ${n}/Kids[${A.cenas.map((_,i)=>3+i*3+" 0 R").join(" ")}]>>`));
 for(let i=0;i<n;i++){aviso(i/n);await respira();const j=new Uint8Array(await(await jpeg(A,i)).arrayBuffer()),o=3+i*3,c=`0.047 0.047 0.051 rg 0 0 ${PW} ${PH} re f q ${PW} 0 0 ${ih.toFixed(2)} 0 ${((PH-ih)/2).toFixed(2)} cm /I Do Q`;
  obj(o,()=>poe(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${PW} ${PH}]/Resources<</XObject<</I ${o+2} 0 R>>>>/Contents ${o+1} 0 R>>`));obj(o+1,()=>poe(`<</Length ${c.length}>>stream\n${c}\nendstream`));
  obj(o+2,()=>{poe(`<</Type/XObject/Subtype/Image/Width ${LARG*ESC}/Height ${ALT*ESC}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`);poe(j);poe("\nendstream")})}
 const x=tam,q=pos.length;poe(`xref\n0 ${q}\n0000000000 65535 f \n`+pos.slice(1).map(p=>String(p).padStart(10,"0")+" 00000 n \n").join("")+`trailer<</Size ${q}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(partes,{type:"application/pdf"})}

// ---- GIF: paleta única, e cada quadro guarda só o que mudou
function paleta(amostras){const h=new Uint32Array(32768);for(const d of amostras)for(let i=0;i<d.length;i+=4)h[(d[i]>>3)<<10|(d[i+1]>>3)<<5|d[i+2]>>3]++;
 const cs=[];h.forEach((n,k)=>{if(n)cs.push([k>>10,k>>5&31,k&31,Math.sqrt(n)])});
 const mede=l=>{let m=[99,99,99],x=[0,0,0],p=0;for(const c of l){for(let i=0;i<3;i++){if(c[i]<m[i])m[i]=c[i];if(c[i]>x[i])x[i]=c[i]}p+=c[3]}const r=[0,1,2].map(i=>x[i]-m[i]),e=r.indexOf(Math.max(...r));return{l,e,v:r[e]*p}};
 const cx=[mede(cs)];while(cx.length<255){cx.sort((a,b)=>a.v-b.v);const b=cx.pop();if(!b.v){cx.push(b);break}b.l.sort((p,q)=>p[b.e]-q[b.e]);let s=0,t=b.l.reduce((a,c)=>a+c[3],0)/2,k=0;while(k<b.l.length-1&&s<t)s+=b.l[k++][3];k=Math.max(1,Math.min(b.l.length-1,k));cx.push(mede(b.l.slice(0,k)),mede(b.l.slice(k)))}
 const cor=cx.map(({l})=>{const p=l.reduce((a,c)=>a+c[3],0);return[0,1,2].map(i=>Math.round(l.reduce((a,c)=>a+c[i]*c[3],0)/p*255/31))}),mapa=new Int16Array(32768).fill(-1);
 return{cor,acha:k=>{if(mapa[k]>=0)return mapa[k];const r=(k>>10)*255/31,g=(k>>5&31)*255/31,b=(k&31)*255/31;let m=1e9,q=0;cor.forEach((c,i)=>{const d=(c[0]-r)**2*2+(c[1]-g)**2*4+(c[2]-b)**2;if(d<m){m=d;q=i}});return mapa[k]=q}}}
function lzw(px){const out=[];let buf=0,bits=0,tam=9,prox=258,dic=new Map;const poe=c=>{buf|=c<<bits;bits+=tam;while(bits>=8){out.push(buf&255);buf>>>=8;bits-=8}};poe(256);let p=px[0];
 for(let i=1;i<px.length;i++){const c=px[i],k=p<<8|c,v=dic.get(k);if(v!==undefined){p=v;continue}poe(p);if(prox<4096){dic.set(k,prox);if(prox===1<<tam)tam++;prox++}else{poe(256);dic=new Map;tam=9;prox=258}p=c}
 poe(p);poe(257);if(bits)out.push(buf&255);return out}
async function gif(A,aviso,q){const W=q==="max"?1080:720,H=W*ALT/LARG,s=roteiro(A.cenas.length,true),c=tela(W,H),g=c.getContext("2d",{willReadFrequently:true}),pinta=t=>{quadro(g,A,t);return g.getImageData(0,0,W,H).data};
 const qs=[];for(const x of s){if(x.i===x.j){for(const a of[.35,.7])qs.push([{i:x.i,j:x.i,t:0,a},8]);qs.push([{i:x.i,j:x.i,t:0,a:1},Math.round(PARA*100)-16])}else{const n=Math.round(x.d/.08);for(let k=1;k<=n;k++)qs.push([{i:x.i,j:x.j,t:suave(k/n),a:0},8])}}
 const am=[];A.cenas.forEach((_,i)=>am.push(pinta({i,j:i,t:0,a:1})));const pal=paleta(am),o=[],w16=n=>o.push(n&255,n>>8);const partes=[];
 for(const ch of"GIF89a")o.push(ch.charCodeAt(0));w16(W);w16(H);o.push(0xF7,0,0);for(let i=0;i<256;i++)o.push(...(pal.cor[i]||[0,0,0]));o.push(0x21,0xFF,11,...[..."NETSCAPE2.0"].map(x=>x.charCodeAt(0)),3,1,0,0,0);
 let ant=null;for(let f=0;f<qs.length;f++){const d=pinta(qs[f][0]),px=new Uint8Array(W*H);for(let i=0,k=0;k<px.length;i+=4,k++)px[k]=pal.acha((d[i]>>3)<<10|(d[i+1]>>3)<<5|d[i+2]>>3);
  let x0=0,y0=0,x1=W-1,y1=H-1;if(ant){x0=W;y0=H;x1=-1;y1=-1;for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k++)if(px[k]!==ant[k]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;y1=y}if(x1<0)x0=y0=x1=y1=0}
  const w=x1-x0+1,h=y1-y0+1,r=new Uint8Array(w*h);for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k++){const q=(y+y0)*W+x+x0;r[k]=ant&&px[q]===ant[q]?255:px[q]}
  o.push(0x21,0xF9,4,5);w16(qs[f][1]);o.push(255,0,0x2C);w16(x0);w16(y0);w16(w);w16(h);o.push(0,8);const l=lzw(r);for(let i=0;i<l.length;i+=255){const b=l.slice(i,i+255);o.push(b.length);for(const v of b)o.push(v)}o.push(0);
  partes.push(new Uint8Array(o));o.length=0;ant=px;aviso((f+1)/qs.length);await respira()}
 partes.push(new Uint8Array([0x3B]));return new Blob(partes,{type:"image/gif"})}

// ---- MP4 (H.264): o navegador comprime, aqui só montamos o arquivo
const FPS=30,OPC=[[2160,2700,28e6,["avc1.640033","avc1.4d0033","avc1.640034"]],[1080,1350,12e6,["avc1.640028","avc1.4d0028","avc1.42e028"]]];
const ajuste=({codec,w,h,br})=>({codec,width:w,height:h,bitrate:br,framerate:FPS,latencyMode:"quality",avc:{format:"avc"}});
// devolve o melhor tamanho que este navegador consegue gravar
async function temMP4(q){if(!("VideoEncoder"in window))return null;for(const[w,h,br,cs]of OPC.slice(q==="max"?0:1))for(const codec of cs)try{const o={codec,w,h,br};if((await VideoEncoder.isConfigSupported(ajuste(o))).supported)return o}catch{}return null}
function montaMP4(am,avcC,VW,VH){const u32=n=>[n>>>24,n>>>16&255,n>>>8&255,n&255],u16=n=>[n>>8&255,n&255],str=s=>[...s].map(c=>c.charCodeAt(0)),z=n=>Array(n).fill(0);
 const box=(t,...f)=>{const p=f.flat();return[...u32(p.length+8),...str(t),...p]},cheia=(t,v,fl,...f)=>box(t,[v,fl>>16&255,fl>>8&255,fl&255],...f);
 const ESCALA=FPS*1000,PASSO=1000,n=am.length,d=n*PASSO,mat=[...u32(65536),...z(12),...u32(65536),...z(12),...u32(0x40000000)];
 const chaves=am.flatMap((a,i)=>a.chave?[i+1]:[]),difs=am.map((a,i)=>Math.round(a.ts*FPS/1e6)-i),min=Math.min(...difs),ct=difs.some(x=>x!==difs[0]);
 const ftyp=box("ftyp",str("isom"),u32(512),str("isomiso2avc1mp41"));
 const moov=off=>box("moov",cheia("mvhd",0,0,z(8),u32(ESCALA),u32(d),u32(65536),u16(256),z(10),mat,z(24),u32(2)),box("trak",cheia("tkhd",0,3,z(8),u32(1),z(4),u32(d),z(8),z(8),mat,u32(VW*65536),u32(VH*65536)),
  box("mdia",cheia("mdhd",0,0,z(8),u32(ESCALA),u32(d),u16(0x55C4),z(2)),cheia("hdlr",0,0,z(4),str("vide"),z(12),str("Video"),z(1)),box("minf",cheia("vmhd",0,1,z(8)),box("dinf",cheia("dref",0,0,u32(1),cheia("url ",0,1))),
   box("stbl",cheia("stsd",0,0,u32(1),box("avc1",z(6),u16(1),z(16),u16(VW),u16(VH),u32(0x480000),u32(0x480000),z(4),u16(1),z(32),u16(24),[255,255],box("avcC",[...avcC]))),cheia("stts",0,0,u32(1),u32(n),u32(PASSO)),
    ct?cheia("ctts",0,0,u32(n),difs.flatMap(x=>[...u32(1),...u32((x-min)*PASSO)])):[],cheia("stss",0,0,u32(chaves.length),chaves.flatMap(u32)),cheia("stsc",0,0,u32(1),u32(1),u32(n),u32(1)),cheia("stsz",0,0,u32(0),u32(n),am.flatMap(a=>u32(a.b.length))),cheia("stco",0,0,u32(1),u32(off)))))));
 const t=moov(0).length,total=am.reduce((s,a)=>s+a.b.length,0);return new Blob([new Uint8Array(ftyp),new Uint8Array(moov(ftyp.length+t+8)),new Uint8Array([...u32(total+8),...str("mdat")]),...am.map(a=>a.b)],{type:"video/mp4"})}
async function mp4(A,aviso,q){const op=await temMP4(q);if(!op)throw new Error("semmp4");const am=[];let avcC=null,erro=null;
 const e=new VideoEncoder({output:(k,m)=>{if(m?.decoderConfig?.description){const s=m.decoderConfig.description;avcC=ArrayBuffer.isView(s)?new Uint8Array(s.buffer,s.byteOffset,s.byteLength):new Uint8Array(s)}const b=new Uint8Array(k.byteLength);k.copyTo(b);am.push({b,ts:k.timestamp,chave:k.type==="key"})},error:x=>erro=x});
 e.configure(ajuste(op));const s=roteiro(A.cenas.length,false),n=Math.round(dura(s)*FPS),c=tela(op.w,op.h),g=c.getContext("2d");
 for(let f=0;f<n&&!erro;f++){quadro(g,A,noTempo(s,f/FPS));const v=new VideoFrame(c,{timestamp:Math.round(f*1e6/FPS),duration:Math.round(1e6/FPS)});e.encode(v,{keyFrame:f%60===0});v.close();aviso(f/n);do await respira();while(e.encodeQueueSize>6&&!erro)}
 if(erro)throw erro;await e.flush();e.close();if(!avcC||!am.length)throw new Error("vazio");return montaMP4(am,avcC,op.w,op.h)}

return{LARG,ALT,prepara,quadro,roteiro,dura,noTempo,jpeg,pdf,gif,mp4,temMP4}})();
