// PIXEL ART: arquibancada inspirada em São Januário, bonecos dos jogadores e o verso das cartas.
// Usado pelo campo (app.js) e pelo download (exporta.js).
const PIXEL=(()=>{
// semente fixa: o desenho não muda a cada repintura
const sorte=s=>()=>(s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0,((s^s>>>14)>>>0)/4294967296);

// cruz (pátea, de pontas recortadas), centro 0,0 e raio 1
const CRUZ=(()=>{const a=[[-.13,-.13],[-.44,-1],[0,-.8],[.44,-1],[.13,-.13]],p=[];for(let k=0;k<4;k++){const c=Math.cos(k*Math.PI/2),s=Math.sin(k*Math.PI/2);for(const[x,y]of a)p.push([x*c-y*s,x*s+y*c])}return p})();
const dentro=(x,y,pol)=>{let d=false;for(let i=0,j=pol.length-1;i<pol.length;j=i++){const[a,b]=pol[i],[c,e]=pol[j];if(b>y!==e>y&&x<(c-a)*(y-b)/(e-b)+a)d=!d}return d};
const cruzD=(r=1,cx=0,cy=0)=>"M"+CRUZ.map(([x,y])=>`${(cx+x*r).toFixed(2)} ${(cy+y*r).toFixed(2)}`).join("L")+"Z";

// ---- arquibancada: devolve um canvas pequeno (1 pixel = 1 quadradinho), para ampliar sem suavizar
const cacheA=new Map;
function arquibancada(cols,rows){const k=cols+"x"+rows;if(cacheA.has(k))return cacheA.get(k);
 const c=document.createElement("canvas");c.width=cols;c.height=rows;const g=c.getContext("2d"),r=sorte(1898),px=(x,y,cor)=>{g.fillStyle=cor;g.fillRect(x,y,1,1)};
 const teto=Math.max(3,Math.round(rows*.2)),muro=Math.max(2,Math.round(rows*.14)),t0=teto,t1=rows-muro,alt=t1-t0;
 // cobertura: borda vermelha, estrutura cinza e as cabines
 g.fillStyle="#3a3a3e";g.fillRect(0,0,cols,teto);g.fillStyle="#c8202b";g.fillRect(0,0,cols,1);g.fillStyle="#e9e7e2";g.fillRect(0,teto-1,cols,1);
 for(let x=2;x<cols-2;x+=4){px(x,teto-2,"#e9e7e2");px(x+1,teto-2,"#7d8a95")}
 // degraus brancos; laterais pretas que se abrem para baixo
 for(let y=t0;y<t1;y++){const v=(y-t0)/alt,e=Math.round(cols*(.1+.12*v)),d=Math.round(cols*(.9-.1*v));
  for(let x=0;x<cols;x++){const preto=x<e||x>=d;px(x,y,preto?(y%2?"#1d1d20":"#29292d"):(y%2?"#f2f1ed":"#d9d8d3"))}}
 // cruz vermelha no meio, com sombra
 const cy=t0+alt*.47,rh=alt*.5,rw=rh*1.55,cx=cols/2;
 for(let y=t0;y<t1;y++)for(let x=Math.floor(cx-rw-1);x<cx+rw+1;x++){const u=(x+.5-cx)/rw,w=(y+.5-cy)/rh;if(dentro(u,w,CRUZ))px(x,y,dentro((x-.5-cx)/rw,(y-.5-cy)/rh,CRUZ)?"#d61f2a":"#a5141d")}
 // torcida espalhada
 const pele=["#f1c7a5","#d9a27c","#b07a52","#7a4e31","#4e3221"];
 for(let y=t0;y<t1;y++)for(let x=0;x<cols;x++){if(r()>.09)continue;const d=g.getImageData(x,y,1,1).data,claro=d[0]>200,verm=d[0]>150&&d[1]<60;
  px(x,y,verm?(r()<.5?"#f6f5f2":"#111"):claro?["#111","#111","#2a2a2d","#c8202b",pele[r()*5|0],"#6b6b70"][r()*6|0]:["#f6f5f2","#d9d8d3","#c8202b",pele[r()*5|0]][r()*4|0])}
 // muro com placas genéricas
 g.fillStyle="#141416";g.fillRect(0,t1,cols,muro);const cores=["#c8202b","#f6f5f2","#1f4fa0","#f3bd3c","#2a2a2d"];
 for(let x=1;x<cols-2;){const w=8+(r()*10|0),cor=cores[r()*5|0];if(x+w>cols-1)break;g.fillStyle=cor;g.fillRect(x,t1+1,w,muro-1);
  const tx=cor==="#f6f5f2"||cor==="#f3bd3c"?"#111":"#f6f5f2";for(let i=2;i<w-2;i++)if(r()<.6)px(x+i,t1+1+((muro-1)>>1),tx);x+=w+1}
 cacheA.set(k,c);return c}

// ---- cores tiradas da foto (pele e cabelo)
const cacheC=new Map;
const lum=([r,g,b])=>.3*r+.59*g+.11*b,sat=([r,g,b])=>Math.max(r,g,b)-Math.min(r,g,b);
const mediana=a=>{if(!a.length)return null;a.sort((p,q)=>lum(p)-lum(q));return a[a.length>>1]};
const hex=c=>"#"+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join("");
const escurece=(h,f)=>hex([1,3,5].map(i=>parseInt(h.slice(i,i+2),16)*f));
function cores(url){if(!url)return Promise.resolve(null);if(cacheC.has(url))return cacheC.get(url);
 const p=fetch(url,{referrerPolicy:"no-referrer"}).then(r=>r.ok?r.blob():Promise.reject()).then(createImageBitmap).then(im=>{const W=40,H=52,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0,W,H);const d=g.getImageData(0,0,W,H).data;
  const caixa=(x0,x1,y0,y1,ok)=>{const a=[];for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*W+x)*4,c=[d[i],d[i+1],d[i+2]];if(ok(c))a.push(c)}return a};
  const fundo=c=>lum(c)>215&&sat(c)<30,peleOk=c=>!fundo(c)&&lum(c)>45&&c[0]>=c[2]&&c[0]>=c[1]-8;
  const pele=mediana(caixa(14,26,17,28,peleOk)),cab=caixa(13,27,2,9,c=>!fundo(c));
  if(!pele)return null;const pl=hex(pele),cb=cab.length>25?mediana(cab):null;
  return{pele:pl,sombra:escurece(pl,.82),cabelo:cb&&Math.abs(lum(cb)-lum(pele))>22?hex(cb):escurece(pl,.7)}}).catch(()=>null);
 cacheC.set(url,p);return p}
const PADRAO={pele:"#c68a62",sombra:"#a2704f",cabelo:"#2a1d16"};

// ---- boneco: 16 colunas; a altura das pernas segue a altura do jogador
const LARG=16,MAXL=37;
function boneco(alt,c,gol,cara){c=c||PADRAO;const pernas=Math.max(1,Math.min(6,3+Math.round(((alt||1.8)-1.8)/.04))),tot=10+10+4+pernas+4+1,y0=MAXL-tot,px=[];
 const p=(x,y,cor,cls)=>px.push([x,y0+y,cor,cls||""]),lin=(x0,x1,y,cor,cls)=>{for(let x=x0;x<=x1;x++)p(x,y,cor,cls)};
 const S=c.pele,s=c.sombra,Hc=c.cabelo,K=gol?"#1f7a63":"#151517",W="#f4f3ef",R="#d61f2a",B=gol?"#151517":"#151517";
 // cabeça
 lin(5,10,0,Hc);lin(4,11,1,Hc);p(4,2,Hc);lin(5,10,2,S);p(11,2,Hc);for(let y=3;y<9;y++)lin(4,11,y,S);p(3,5,s);p(12,5,s);lin(5,10,8,S);lin(4,4,3,Hc);lin(11,11,3,Hc);lin(6,9,9,s);
 // rostos (o CSS mostra um de cada vez)
 p(6,4,"#1b1b1d","r0");p(9,4,"#1b1b1d","r0");lin(7,8,7,"#8a4b3a","r0");
 lin(5,6,4,"#1b1b1d","r1");lin(9,10,4,"#1b1b1d","r1");p(5,3,"#1b1b1d","r1");p(10,3,"#1b1b1d","r1");lin(6,9,6,"#1b1b1d","r1");lin(6,9,7,"#fff","r1");lin(6,9,8,"#1b1b1d","r1");p(12,1,"#6fb7ff","r1");p(12,2,"#6fb7ff","r1");
 p(5,4,"#1b1b1d","r2");p(6,3,"#1b1b1d","r2");p(7,4,"#1b1b1d","r2");p(8,4,"#1b1b1d","r2");p(9,3,"#1b1b1d","r2");p(10,4,"#1b1b1d","r2");p(4,6,"#ef8a8a","r2");p(11,6,"#ef8a8a","r2");lin(6,9,6,"#6a1f1f","r2");lin(6,9,7,"#6a1f1f","r2");lin(7,8,7,"#ff9a9a","r2");p(5,6,"#6a1f1f","r2");p(10,6,"#6a1f1f","r2");
 // camisa (preta com faixa branca na diagonal; goleiro sem faixa)
 for(let y=10;y<20;y++)lin(4,11,y,K);lin(6,9,10,W);
 if(!gol)for(let y=10;y<20;y++){const x=Math.round(11-(y-10)*.75);for(const d of[-1,0,1])if(x+d>=4&&x+d<=11)p(x+d,y,W)}
 if(!gol){p(9,12,R);p(10,12,R);p(9,11,R);p(10,13,R);p(8,12,R)}
 // braços para baixo (b0) e para cima, comemorando (b1)
 for(let y=10;y<13;y++){p(2,y,K,"b0");p(3,y,K,"b0");p(12,y,K,"b0");p(13,y,K,"b0")}for(let y=13;y<18;y++){p(2,y,S,"b0");p(3,y,S,"b0");p(12,y,S,"b0");p(13,y,S,"b0")}if(gol){for(const x of[2,3,12,13])p(x,17,W,"b0")}
 p(3,10,K,"b1");p(12,10,K,"b1");for(let y=6;y<10;y++){p(2,y,K,"b1");p(13,y,K,"b1")}for(let y=2;y<6;y++){p(2,y,S,"b1");p(13,y,S,"b1")}p(1,2,S,"b1");p(14,2,S,"b1");
 // calção, pernas, meião e chuteira
 for(let y=20;y<24;y++)lin(4,11,y,B);p(7,23,"#0000");p(8,23,"#0000");
 for(let y=24;y<24+pernas;y++){lin(5,6,y,S);lin(9,10,y,S)}const m=24+pernas,mc=gol?"#151517":"#151517";
 lin(5,6,m,W);lin(9,10,m,W);for(let y=m+1;y<m+4;y++){lin(5,6,y,mc);lin(9,10,y,mc)}lin(4,6,m+4,"#e4202f");lin(9,11,m+4,"#e4202f");
 const so=cara==null?null:["r"+cara,cara===2?"b1":"b0"],grupos={};for(const[x,y,cor,cls]of px){if(cor==="#0000"||so&&cls&&!so.includes(cls))continue;(grupos[cls]??=[]).push(`<rect x="${x}" y="${y}" width="1.04" height="1.04" fill="${cor}"/>`)}
 return`<svg class="bon" viewBox="0 0 ${LARG} ${MAXL}" shape-rendering="crispEdges" aria-hidden="true"><ellipse cx="8" cy="${MAXL-.4}" rx="5.5" ry="1" fill="#0005"/>${Object.entries(grupos).map(([k,v])=>`<g${k?` class="${k}"`:""}>${v.join("")}</g>`).join("")}</svg>`}

// ---- verso da carta: escudo inspirado no do Vasco (não é o escudo oficial)
const verso=()=>`<defs><clipPath id="vsE"><path d="M14 16h72v52c0 26-18 40-36 50C32 108 14 94 14 68z"/></clipPath></defs><path d="M10 12h80v56c0 29-20 44-40 55C30 112 10 97 10 68z" fill="#f6f5f2"/><path d="M14 16h72v52c0 26-18 40-36 50C32 108 14 94 14 68z" fill="#111"/><g clip-path="url(#vsE)"><path d="M86 22 22 118l-16-8L70 14z" fill="#f6f5f2"/></g><path d="${cruzD(21,56,47)}" fill="#d61f2a" stroke="#111" stroke-width="1.4"/>`;

return{arquibancada,cores,boneco,verso,PADRAO,MAXL,LARG,cruzD}})();
