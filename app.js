{
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const num=(v,d=1)=>v.toLocaleString("pt-BR",{maximumFractionDigits:d});
const eur=v=>v==null?"Sem valor":v===0?"Livre":v<1?"€ "+num(v*1000,0)+" mil":"€ "+num(v,2)+" mi";
const eurS=v=>(v<0?"−":"")+"€ "+num(Math.abs(v),2)+" mi";
const brl=v=>"R$ "+num(v*META.cambio,1)+" mi";
const ler=(k,d)=>{try{return JSON.parse(localStorage.getItem("vasco."+k))??d}catch{return d}};
const grava=(k,v)=>{try{localStorage.setItem("vasco."+k,JSON.stringify(v))}catch{}};
const copia=o=>JSON.parse(JSON.stringify(o));
const igual=(a,b)=>String(a)===String(b);

let ocultos=ler("ocultos",[]),lente=ler("lente","funcao"),foco=null,abreBanco=false,tipoEsp="",verRes=ler("verReservas",false),entra=null,liga=false,tocaLiga=false,estilo=ler("estilo","carta");
let novos=ler("novos",[]),extras=ler("extras",{}),salvos=ler("salvos",{});
const todos=()=>[...ELENCO,...ALVOS,...novos];
const J=id=>todos().find(p=>igual(p.id,id));
const hoje=new Date(2026,11,12);
const idadeD=p=>p.nasc?(hoje-new Date(p.nasc))/31557600000:p.idadeFixa;
const idade=p=>Math.floor(idadeD(p));
// Nível: valor de mercado em escala log, corrigido pela idade, mais bônus de minutos (alvos recebem bônus neutro)
const nivel=p=>{const v=(p.valor??.1)*(1+Math.max(0,idade(p)-27)*.25);return Math.round(Math.max(50,62+9*Math.log10(Math.max(v,.03)*10))+(p.alvo||REFORCO.includes(p.id)?2.5:Math.min(5,p.min/5000*5)))};
// Onde cada um joga (mapas.js): 20% dos jogos na função, e ao menos quatro, valem como função de origem; dois jogos, como adaptável
const jogosEm=(p,f)=>{const m=MAPAS[p.id]?.[3];if(!m)return 3;const t=Object.values(m).reduce((a,b)=>a+b,0),n=(m[f]||0)+({MD:m.PD,ME:m.PE,PD:m.MD,PE:m.ME,ALD:m.LD,ALE:m.LE}[f]||0);return n>=4&&n/t>=.2?0:n>=2?1:3};
const enc=(p,f)=>FUNCOES[p.id]?.nao.includes(f)?2:FUNCOES[p.id]?.faz.includes(f)?0:FUNCOES[p.id]?.quase.includes(f)?1:Math.min(jogosEm(p,f),ENCAIXE[f][0].includes(p.pos)?0:ENCAIXE[f][1].includes(p.pos)?1:2);
const mapa=p=>MAPAS[p.id]?.[0]>=TOQUES_MIN?MAPAS[p.id]:null;
// recuo de quem joga no meio: metade pela altura média dos toques, metade pelos jogos em cada função
const FUND={GOL:0,ZAG:0,LD:1,LE:1,ALD:1,ALE:1,VOL:1,MC:2,MEI:3,MD:3,ME:3,PD:3,PE:3,SA:4,CA:4};
const recuo=p=>{if(RECUO[p.id]!=null)return RECUO[p.id];const m=mapa(p),b={ZAG:.2,VOL:1.4,MC:2,MEI:2.8}[p.pos]??3;if(!m)return b;const t=Object.entries(m[3]),n=t.reduce((s,x)=>s+x[1],0);return(Math.max(0,1+(m[1]-44)/7)+(n?t.reduce((s,[k,v])=>s+FUND[k]*v,0)/n:b))/2};
const doMeio=p=>["VOL","MC","MEI"].includes(p.pos);
// quanto o recuo do jogador destoa da vaga: volante único pede o mais recuado do time
const destoa=(p,f,ss)=>{const a={VOL:ss.filter(s=>s[0]==="VOL").length===1?1:1.4,MC:2,MEI:3,ZAG:0}[f];return a!=null&&doMeio(p)?Math.abs(recuo(p)-a):0};
const habito=p=>{const m=mapa(p);return!m||Math.abs(m[2]-50)<4?"":m[2]<50?"E":"D"};
const peTrocado=(p,x)=>p.pe==="direito"?x<45&&habito(p)==="E":p.pe==="esquerdo"&&x>55&&habito(p)==="D";
// melhor distribuição possível de n jogadores em n vagas (exata, por programação dinâmica)
const distribui=(n,cst)=>{const N=1<<n,c=new Float64Array(N).fill(Infinity),v=new Int8Array(N);c[0]=0;for(let m=0;m<N;m++){if(c[m]===Infinity)continue;let i=0;for(let b=m;b;b&=b-1)i++;if(i>=n)continue;for(let k=0;k<n;k++)if(!(m>>k&1)){const w=c[m]+cst(i,k),q=m|1<<k;if(w<c[q]-1e-9){c[q]=w;v[q]=k}}}const o=Array(n);for(let m=N-1,i=n-1;i>=0;i--){o[i]=v[m];m^=1<<v[m]}return o};
const pena=(p,f)=>[0,4,(p.pos==="GOL")!==(f==="GOL")?45:14][enc(p,f)];
// desempate: meia prefere jogar por dentro a ir para a ponta
const custo=(p,f)=>pena(p,f)+(["MEI","MC","VOL"].includes(p.pos)&&["PD","PE","MD","ME","SA","CA"].includes(f)?1.5:0)+(enc(p,f)===2?Math.abs((FUND[p.pos]??3)-FUND[f])*3:0); // fora de posição, melhor perto da origem: atacante não vira zagueiro
const efet=(p,f)=>nivel(p)-pena(p,f);
const ini=p=>p.nome.split(" ").map(x=>x[0]).slice(0,2).join("");
const foto=(p,c="av")=>p.foto?`<img class="${c}" src="${esc(p.foto)}" alt="" referrerpolicy="no-referrer" data-i="${esc(ini(p))}" draggable="false">`:`<span class="${c} ini">${esc(ini(p))}</span>`;
document.addEventListener("error",e=>{const t=e.target;if(t.tagName==="IMG"){const s=document.createElement("span");s.className=t.className+" ini";s.textContent=t.dataset.i;t.replaceWith(s)}},true);
const aviso=(t,volta)=>{const a=$("#aviso");a.textContent=t;if(volta){const b=document.createElement("button");b.textContent="Desfazer";b.onclick=e=>{e.stopPropagation();a.hidden=true;volta()};a.append(b)}a.hidden=false;clearTimeout(aviso.t);aviso.t=setTimeout(()=>a.hidden=true,volta?7000:3500)};

// ---- país, ícones e selos
const FL={Equador:'<path fill="#fd0" d="M0 0h30v10H0z"/><path fill="#034ea2" d="M0 10h30v5H0z"/><path fill="#ed1c24" d="M0 15h30v5H0z"/><ellipse cx="15" cy="10.4" rx="2.6" ry="3.4" fill="#8fc7e8" stroke="#6b4a1f" stroke-width=".9"/><path d="M11.4 6.4Q13.4 5 15 6.4 16.6 5 18.6 6.4" fill="none" stroke="#3a2a16" stroke-width="1.1"/>',Venezuela:'<path fill="#fc0" d="M0 0h30v7H0z"/><path fill="#00247d" d="M0 6.7h30v6.6H0z"/><path fill="#cf142b" d="M0 13.3h30V20H0z"/><g fill="#fff"><circle cx="9.5" cy="11.6" r=".8"/><circle cx="11.6" cy="9.8" r=".8"/><circle cx="14" cy="8.9" r=".8"/><circle cx="16" cy="8.9" r=".8"/><circle cx="18.4" cy="9.8" r=".8"/><circle cx="20.5" cy="11.6" r=".8"/></g>',Brasil:'<path fill="#009b3a" d="M0 0h30v20H0z"/><path fill="#fedf00" d="M15 2l12 8-12 8L3 10z"/><circle cx="15" cy="10" r="4.4" fill="#002776"/>',Argentina:'<path fill="#74acdf" d="M0 0h30v20H0z"/><path fill="#fff" d="M0 6.7h30v6.6H0z"/><circle cx="15" cy="10" r="2.2" fill="#f6b40e"/>',Uruguai:'<path fill="#fff" d="M0 0h30v20H0z"/><path stroke="#0038a8" stroke-width="2.2" d="M0 5.5h30M0 10h30M0 14.5h30M0 19h30"/><path fill="#fff" d="M0 0h12v11H0z"/><circle cx="6" cy="5.5" r="3" fill="#fcd116"/>','Colômbia':'<path fill="#fcd116" d="M0 0h30v10H0z"/><path fill="#003893" d="M0 10h30v5H0z"/><path fill="#ce1126" d="M0 15h30v5H0z"/>',Portugal:'<path fill="#f00" d="M0 0h30v20H0z"/><path fill="#060" d="M0 0h12v20H0z"/><circle cx="12" cy="10" r="4" fill="#ff0"/><circle cx="12" cy="10" r="2" fill="#fff"/>',Angola:'<path fill="#cc092f" d="M0 0h30v10H0z"/><path d="M0 10h30v10H0z"/><circle cx="15" cy="10" r="3.6" fill="none" stroke="#ffcb00" stroke-width="1.8"/>',Gana:'<path fill="#ce1126" d="M0 0h30v7H0z"/><path fill="#fcd116" d="M0 6.7h30v7H0z"/><path fill="#006b3f" d="M0 13.3h30V20H0z"/><path d="M15 6l1.2 3h3l-2.4 2 .9 3-2.7-1.8-2.7 1.8.9-3-2.4-2h3z"/>'};
const sigla=p=>PAIS[p.pais]||String(p.pais||"").slice(0,3).toUpperCase();
const band=p=>FL[p.pais]?`<svg class="fl" viewBox="0 0 30 20" role="img" aria-label="${esc(p.pais)}">${FL[p.pais]}</svg>`:"";
const sv=d=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const troca='<path d="M4 8h15l-4-4M20 16H5l4 4"/>';
const IC={compra:sv('<circle cx="12" cy="12" r="9.5"/><path d="M15 9c-.6-1.2-1.7-1.6-3-1.6-1.7 0-3 .8-3 2.2 0 3.2 6 1.6 6 4.7 0 1.5-1.4 2.3-3 2.3-1.5 0-2.7-.6-3.2-1.9M12 5.5v13"/>'),livre:sv('<path d="M6 3h9l4 4v14H6zM9.500 11l5 5M14.500 11l-5 5"/>'),emprestimo:sv(troca),opcao:sv(troca),rescisao:sv('<path d="M9 8L7 6a3.500 3.500 0 0 0-5 5l3 3M15 16l2 2a3.500 3.500 0 0 0 5-5l-3-3M8 2v2M16 20v2M2 16h2M20 8h2"/>'),indef:sv('<circle cx="12" cy="12" r="9.500"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.3-1 .8-1 1.700M12 16.800v.1"/>'),olho:sv('<path d="M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="2.800"/>'),naoOlho:sv('<path d="M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12zM4 20L20 4"/>'),
 elo:sv('<path d="M10 14a4.500 4.500 0 0 0 6.500 0l3-3a4.600 4.600 0 0 0-6.500-6.500l-1 1M14 10a4.500 4.500 0 0 0-6.500 0l-3 3a4.600 4.600 0 0 0 6.500 6.500l1-1"/>'),
 sobe:sv('<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>'),fica:sv('<path d="M4 12h16M15 7l5 5-5 5"/>'),cai:sv('<path d="M3 7l6 6 4-4 8 9M15 18h6v-6"/>')};
const barras=n=>`<svg class="ic sig" viewBox="0 0 24 24" aria-hidden="true">${[1,2,3,4].map(i=>`<rect x="${i*6-5}" y="${21-i*4.6}" width="4.200" height="${i*4.6}" rx="1" fill="currentColor" opacity="${i<=n?1:.28}"/>`).join("")}</svg>`;
const CURTO={livre:"Livre",compra:"Compra",emprestimo:"Emprést.",opcao:"Emprést.",rescisao:"Rescisão",indef:"A definir"};
const neg=p=>NEGOCIO[p.id]||(p.alvo?[p.negocio||"indef",""]:null);
const deFora=p=>p.alvo||REFORCO.includes(p.id);
const base=p=>BASE.some(i=>igual(i,p.id));

// Tendência de valor: idade, última mudança no Transfermarkt e minutos em campo
const TEND={sobe:["Tende a valorizar","Valoriza"],fica:["Tende a ficar estável","Estável"],cai:["Tende a desvalorizar","Desvaloriza"]};
const tend=p=>{const i=idade(p),a=i-(p.pos==="GOL"?4:0),pq=[],ant=VALOR_ANTES[p.id];let n=a<=21?2:a<=23?1.5:a<=25?.75:a<=27?0:a<=29?-1:a<=31?-1.75:-2.5;
 pq.push(`${i} anos: ${a<=25?"ainda em fase de subir de preço":a<=27?"no auge do preço":"idade em que o preço costuma cair"}`);
 if(ant&&p.valor){const d=(p.valor-ant)/ant;if(Math.abs(d)>.05){n+=d>0?.75:-.75;pq.push(`Última avaliação ${d>0?"subiu":"caiu"} de ${eur(ant)} para ${eur(p.valor)}`)}else pq.push(`Última avaliação manteve ${eur(p.valor)}`)}
 const m=deFora(p)?STATS[p.id]?.min:p.min;if(m!=null){if(m>=(deFora(p)?1500:META.minutosTemporada/2)){n+=.5;pq.push("Joga com frequência e fica em evidência")}else if(!deFora(p)&&!CHEGOU.includes(p.id)&&m<META.minutosTemporada*.15){n-=.5;pq.push("Jogou pouco em 2026")}}
 const k=n>=1?"sobe":n<=-1?"cai":"fica";return{k,n,rot:TEND[k][0],cur:TEND[k][1],pq}};
// Adaptação: minutos pelo Vasco; para os alvos, liga atual e passagem pela Série A
const ADAP=["","Demora a render","Leva um tempo","Rende rápido","Adaptado"],ADAPC=["","Demora","Leva tempo","Rápido","Adaptado"];
const adap=p=>{let n,pq;if(deFora(p)){const[l,br]=ONDE[p.id]||[p.liga||"outra",0],L=LIGAS[l],v=L[1]+(l==="brA"||br?1:p.pais==="Brasil"?.5:0);n=v>=3.5?3:v>=2?2:1;
  pq=l==="brA"?["Já joga na Série A: mesmo ritmo, gramados e viagens"]:[`Vem ${L[2]} ${L[0]}${L[1]<2?", competição mais fraca que a Série A":", com outro ritmo de jogo"}`,br?"Já atuou por clube da Série A":p.pais==="Brasil"?"Brasileiro, mas sem temporada firmada na Série A":"Nunca jogou no futebol brasileiro"]}
 else if(p.min>=1500){n=4;pq=[`${num(p.min,0)} minutos pelo Vasco em 2026`]}else if(CASA.includes(p.id)){n=3;pq=[`Conhece o clube, mas jogou só ${num(p.min,0)} minutos em 2026`]}
 else{n=p.min>=600?3:2;pq=[p.min?`${num(p.min,0)} minutos pelo Vasco em 2026: ${n===3?"já entrou no time":"ainda pouco testado"}`:"Não jogou pelo Vasco em 2026"]}
 return{n,k:"a"+n,rot:ADAP[n],cur:ADAPC[n],pq}};

// ---- pontos fortes e taxas
const txt=(v,u,i)=>{const d=u||i||Math.abs(v)>=10?0:Math.abs(v)<1?2:1;return v.toLocaleString("pt-BR",{minimumFractionDigits:d,maximumFractionDigits:d})+(u||"")};
const doGrupo=p=>todos().filter(q=>GRUPO[q.pos]===GRUPO[p.pos]&&STATS[q.id]&&(STATS[q.id].min==null||STATS[q.id].min>=450));
const faixa=(v,l)=>l.find(x=>v<x[0])[1];
function mapaH(p){const m=MAPAS[p.id];if(!m)return"";const ps=Object.entries(m[3]),l=ps.map(([k,n])=>`${NOMEPOS[k].toLowerCase()} (${n})`),t=l.length?`<p><b>Jogos por posição:</b> ${esc(new Intl.ListFormat("pt-BR").format(l))}.</p>`:"";if(!m[4])return t?`<div class="mapa so"><div><h3>Por onde joga</h3>${t}<p class="mut">Sem mapa de toques publicado. Fonte: FotMob.</p></div></div>`:"";
 const q=[...m[4]].map((c,i)=>+c?`<rect x="${i%9*10}" y="${130-Math.floor(i/9)*10}" width="10.5" height="10.5" opacity="${(+c/9*.92).toFixed(2)}"/>`:"").join(""),ld=faixa(m[2],[[35,"pela esquerda"],[46,"por dentro, mais à esquerda"],[54.5,"pelo centro"],[65,"por dentro, mais à direita"],[101,"pela direita"]]),al=faixa(m[1],[[25,"na própria área"],[42,"na linha de defesa"],[49,"à frente da zaga"],[58,"no meio-campo"],[64,"na intermediária de ataque"],[101,"perto da área rival"]]);
 return`<div class="mapa"><svg viewBox="-2 -2 94 144" role="img" aria-label="Mapa de calor: ${ld}, ${al}"><defs><filter id="borra" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation="4"/></filter></defs><path class="gr" d="M0 0h90v140H0z"/><g fill="#ff2b3a" filter="url(#borra)">${q}</g><path class="ln" d="M0 0h90v140H0zM0 70h90M20 0v22h50V0M20 140v-22h50v22M33 70a12 12 0 1 0 24 0a12 12 0 1 0-24 0"/></svg><div><h3>Por onde joga</h3><p>${m[0]<TOQUES_MIN?"No que há registrado, toca":"Toca"} mais na bola <b>${ld}</b>, em média <b>${al}</b>.</p>${t}<p class="mut">O ataque é para cima. ${num(m[0],0)} toques na temporada, FotMob.${m[0]<TOQUES_MIN?" <b>Amostra pequena.</b>":""}</p></div></div>`}
function dados(p,n=9){const F=FORTES[p.id],s=STATS[p.id];let h="";
 if(F){const im=F[0].filter(x=>x[0]!=="#"),nu=F[0].filter(x=>x[0]==="#").map(x=>x.slice(1));h+=`<div class="ft2">${im.length?`<div><span class="mut">Pontos fortes, segundo a imprensa</span><p class="tg">${im.map(x=>`<b>${esc(x)}</b>`).join("")}</p></div>`:""}${nu.length?`<div><span class="mut">${im.length?"E nos números":"Pontos fortes, pelos números"}</span><p class="tg nu">${nu.map(x=>`<b>${esc(x)}</b>`).join("")}</p></div>`:""}</div>`}
 else h+='<p class="mut">Ainda sem análise publicada que sirva de base para os pontos fortes.</p>';
 if(F?.[2])h+=`<p class="como">${esc(F[2])}</p>`;
 if(!s)return h+`<p class="mut">Sem estatísticas detalhadas da temporada.${p.alvo?"":` No Vasco em 2026: ${p.jogos} jogos, ${num(p.min,0)} minutos.`}</p>`;
 const g=doGrupo(p),l=TAXAS[p.pos].map(k=>{const t=T[k],v=t[2](s);if(v==null)return"";const vs=g.map(q=>t[2](STATS[q.id])).filter(x=>x!=null),md=vs.reduce((a,b)=>a+b,0)/(vs.length||1),lo=Math.min(0,v,...vs),hi=Math.max(v,...vs,.01),X=x=>(x-lo)/(hi-lo)*100;
  return`<div class="tx2 ${v>=md?"bom":""}"><span>${t[0]}<small>${t[1]}</small></span><span class="tr"><i style="width:${Math.max(2,X(v))}%"></i>${vs.length>2?`<u style="left:${X(md)}%"></u>`:""}</span><b>${txt(v,t[3],k==="zero")}</b></div>`}).filter(Boolean).slice(0,n);
 return h+`<div class="txs">${l.join("")}</div><p class="mut">Traço: média dos ${g.length} ${GRUPO[p.pos]} do app. Vermelho: na média ou acima.<br>${s.liga}${s.min?`, ${num(s.min,0)} minutos`:""}. “Por jogo” é a cada 90 minutos.${s.min&&s.min<450?" <b>Amostra pequena.</b>":""}</p>`}
const selos=p=>{const t=tend(p),a=adap(p),n=neg(p),pp=["livre","sim"].includes(vista)?papel(p):"";return`<div class="selos">${pp==="tit"?'<span class="sl tit">Titular</span>':pp==="res"?'<span class="sl res">Reserva</span>':""}${p.alvo?'<span class="sl con">Contratação</span>':REFORCO.includes(p.id)?'<span class="sl ref">Reforço 2027</span>':""}${base(p)?'<span class="sl bas">Base do Vasco</span>':""}${n?`<span class="sl">${IC[n[0]]}${TIPOS[n[0]]}</span>`:""}</div><div class="duo"><div class="k-${t.k}">${IC[t.k]}<b>${t.rot}</b></div><div class="k-${a.k}">${barras(a.n)}<b>${a.rot}</b></div></div>`};


// ---- estado
const padrao={
 livre:{form:"4-2-3-1",xi:[...ULTIMO_JOGO]},
 sim:{modo:"reforcar",form:"4-2-3-1",xi:[288415,430339,742095,958598,670201,576026,135617,991134,663319,957461,525287],orc:20,compras:{},vendas:{},precos:{}},
 zero:{modo:"zero",form:"4-2-3-1",xi:Array(11).fill(null),orc:60,compras:{},vendas:{},precos:{}}
};
let S=Object.assign(copia(padrao),ler("estado",{})),modoSim=ler("modo","sim"),vista="livre",sel=null,fonte="elenco",busca="",hist=[];
// tira os removidos de qualquer time guardado antes (campo, banco, reserva de quem, compras e vendas)
{const fora=i=>REMOVIDOS.has(i)||REMOVIDOS.has(+i),limpa=c=>{if(!c)return;if(c.xi)c.xi=c.xi.map(i=>i!=null&&fora(i)?null:i);if(c.banco)c.banco=c.banco.filter(i=>!fora(i));for(const k of["dono","compras","vendas","precos"])if(c[k])for(const i in c[k])if(fora(i))delete c[k][i]};
 for(const k in S)limpa(S[k]);for(const k in salvos)limpa(salvos[k].c);ocultos=ocultos.filter(i=>!fora(i))}
for(const k of ["livre","sim","zero"]){S[k].xi=S[k].xi.map(i=>i!=null&&J(i)?i:null);if(S[k].banco)S[k].banco=S[k].banco.filter(J);
 for(const i in S[k].compras)if(!J(i)||!J(i).alvo)delete S[k].compras[i]} // quem virou jogador do Vasco sai da lista de compras
const LIMBANCO=12;
const oculto=id=>ocultos.some(i=>igual(i,id));
const noXI=id=>C().xi.some(i=>igual(i,id)),noBanco=id=>(C().banco||[]).some(i=>igual(i,id));
const papel=p=>noXI(p.id)?"tit":noBanco(p.id)?"res":"";
const C=()=>S[vista==="livre"?"livre":modoSim];
const ehSim=()=>vista==="sim";
const ehZero=()=>ehSim()&&C().modo==="zero";
const slots=()=>FORMACOES[C().form].s;
const marca=()=>{hist.push([vista,modoSim,copia(C())]);if(hist.length>60)hist.shift()};
const salva=()=>{grava("estado",S);grava("modo",modoSim)};

// ---- dinheiro
const precoBase=p=>C().modo==="zero"?(p.alvo?p.preco:p.valor):p.alvo?p.preco:PERMANENCIA[p.id]?.preco??p.valor;
const preco=p=>C().precos?.[p.id]??precoBase(p);
const tem=p=>!ehSim()||(ehZero()?!!papel(p):(!p.alvo&&p.sit===""&&!(p.id in C().vendas))||p.id in C().compras);
const soma=o=>Object.values(o||{}).reduce((a,b)=>a+b,0);
const gasto=()=>ehZero()?[...C().xi,...(C().banco||[])].reduce((s,i)=>s+(i!=null?preco(J(i))??0:0),0):soma(C().compras);
const receita=()=>soma(C().vendas);
const saldo=()=>C().orc+receita()-gasto();
const disponivel=()=>todos().filter(p=>!oculto(p.id)).filter(p=>!ehSim()||(ehZero()?preco(p)!=null:p.sit!=="sai"));
const comprar=p=>{if(!ehZero()&&tem(p))return true;
 const v=!ehZero()&&p.id in C().vendas?C().vendas[p.id]:preco(p);
 if(v==null){aviso("Defina um preço para "+p.nome+" na ficha.");return false}
 if(v>saldo()+1e-9){aviso(`Faltam ${eurS(v-saldo())} para ter ${p.nome}.`);return false}
 if(!ehZero()){if(p.id in C().vendas)delete C().vendas[p.id];else C().compras[p.id]=v}return true};

// ---- entrosamento (regras em entrosamento.js)
const tcache=new Map;
const tracos=p=>{const c=tcache.get(p.id);if(c)return c;const o={},s=STATS[p.id],tg=(FORTES[p.id]?.[0]||[]).map(x=>x.replace("#","")),ok=s&&(s.min==null||s.min>=450),g=ok?doGrupo(p).map(q=>STATS[q.id]):[];
 const j=k=>s.min&&s[k]!=null?s[k]/s.min*90:-1,m=(k,pj)=>{const v=g.map(q=>pj?(q.min&&q[k]!=null?q[k]/q.min*90:null):q[k]).filter(x=>x!=null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:Infinity};
 for(const[k,[n,re,f]]of Object.entries(ESTILOS))if(p.estilo===k||tg.some(t=>re.test(t))||(ok&&f&&f(s,m,j)))o[k]=n;
 tcache.set(p.id,o);return o};
const juntos=(a,b)=>a.alvo||b.alvo?0:a.min+b.min-META.minutosTemporada; // mínimo garantido em campo ao mesmo tempo
let ecache=new Map;
function ent(xi,form){const ch=form+xi.join();let e=ecache.get(ch);if(e)return e;if(ecache.size>4000)ecache.clear();
 const ss=FORMACOES[form].s,t=xi.map((id,i)=>{const p=id!=null?J(id):null;return p&&enc(p,ss[i][0])<2?{p,i,f:ss[i][0],x:ss[i][1],y:ss[i][2],t:tracos(p)}:null}).filter(Boolean),bon=Array(11).fill(0),lig=[];
 const serve=(q,[fs,ts])=>(!fs||fs.includes(q.f))&&(!ts.length||ts.some(k=>q.t[k]));
 for(const R of COMBINA){if(R.so){for(const a of t)if(serve(a,R.a)&&peTrocado(a.p,a.x)){bon[a.i]+=R.pts;lig.push({R,a:a.p,b:a.p,ia:a.i,ib:a.i,na:true,nb:false})}continue}const ps=[],ga=new Map;for(const a of t)if(serve(a,R.a))for(const b of t){if(a===b||!serve(b,R.b))continue;const d=Math.hypot(a.x-b.x,(a.y-b.y)*1.2);
   if(R.onde==="perto"&&d>46)continue;if(R.onde==="lado"&&!((a.x<45&&b.x<45)||(a.x>55&&b.x>55)||(a.x>=45&&a.x<=55)))continue;
   if(R.invertido&&!(a.x<50?a.p.pe==="direito":a.p.pe==="esquerdo"))continue;
   if(R.pes&&!(a.x<b.x&&a.p.pe==="esquerdo"&&b.p.pe==="direito"))continue;
   if(R.juntos&&(juntos(a.p,b.p)<R.juntos||a.i>b.i))continue;
   ps.push([d,a,b])}
  ps.sort((a,b)=>a[0]-b[0]);
  for(const[,a,b]of ps){const ca=ga.get(a.i)||0,cb=ga.get(b.i)||0,mx=R.max||1;if(ca>=mx||cb>=mx)continue;const na=!ca,nb=!cb;if(!na&&!nb)continue;ga.set(a.i,ca+1);ga.set(b.i,cb+1);if(na)bon[a.i]+=R.pts;if(nb)bon[b.i]+=R.pts;lig.push({R,a:a.p,b:b.p,ia:a.i,ib:b.i,na,nb})}}
 e={lig,bon:bon.map(v=>Math.min(TETO_BONUS,v))};e.tot=e.bon.reduce((a,b)=>a+b,0);ecache.set(ch,e);return e}
const E=()=>ent(C().xi,C().form);
const porque=l=>l.R.por.replace("{pe}",l.a.pe==="direito"?"destro":"canhoto").replace("{ld}",habito(l.a)==="E"?"esquerdo":"direito").replace("{a}",curto(l.a)).replace("{b}",curto(l.b)).replace("{min}",num(Math.floor(juntos(l.a,l.b)/100)*100,0));
const notaEnt=e=>Math.round(Math.min(100,e.tot/44*100)); // média de +4 por titular = 100
// bônus de um jogador: no time, o atual; fora dele, o que ganharia na posição aberta ou na melhor função de origem
const bcache=new Map;
function bonus(p){const c=C(),i=c.xi.findIndex(x=>igual(x,p.id));if(i>=0){const e=E();return{n:e.bon[i],ls:e.lig.filter(l=>(l.ia===i&&l.na)||(l.ib===i&&l.nb)),i}}
 const ch=c.form+c.xi.join()+"|"+sel+"|"+p.id;if(bcache.has(ch))return bcache.get(ch);if(bcache.size>3000)bcache.clear();let m=null;
 slots().forEach(([f],k)=>{if(sel!=null?k!==sel:enc(p,f))return;const xi=[...c.xi];xi[k]=p.id;const e=ent(xi,c.form);if(!m||e.bon[k]>m.n)m={n:e.bon[k],ls:e.lig.filter(l=>(l.ia===k&&l.na)||(l.ib===k&&l.nb)),i:k,se:true}});
 m=m||{n:0,ls:[],se:true};bcache.set(ch,m);return m}
const blocoEnt=(p,longo)=>{if(!["livre","sim"].includes(vista))return"";const b=bonus(p),ts=Object.values(tracos(p));return`<div class="ent"><p class="eh">${IC.elo}<b>Entrosamento ${b.n?"+"+b.n:"sem bônus"}</b>${b.se?`<span class="mut">${sel!=null?"se entrar nesta posição":"se entrar no time"}</span>`:""}</p>${b.ls.map(l=>`<p><b class="pl">+${l.R.pts}</b><span>${longo?`<strong>${l.R.nome}.</strong> ${esc(porque(l))}`:l.R.so?l.R.nome:`${l.R.nome}, com ${esc(curto(l.a===p?l.b:l.a))}`}</span></p>`).join("")}${longo?`<p class="mut">${ts.length?"Estilo: "+ts.join(", ").toLowerCase()+".":"Sem dados para definir o estilo."}${b.n===TETO_BONUS?` O bônus vai até +${TETO_BONUS}.`:""}</p>`:""}</div>`};

// aviso rápido quando alguém ganha ou perde bônus
const entAnt={};let subiu=new Set;
function novidades(){const k=vista==="livre"?"livre":modoSim,e=E(),at={b:{},l:new Set(e.lig.map(l=>l.R.id+l.a.id+"-"+l.b.id))};C().xi.forEach((id,i)=>{if(id!=null)at.b[id]=e.bon[i]});const an=entAnt[k];entAnt[k]=at;subiu=new Set;if(!an)return;
 const up=id=>(at.b[id]||0)>(an.b[id]||0);for(const id in at.b)if(up(id))subiu.add(id);
 const nv=e.lig.filter(l=>!an.l.has(l.R.id+l.a.id+"-"+l.b.id)&&((l.na&&up(l.a.id))||(l.nb&&up(l.b.id)))).sort((a,b)=>b.R.pts-a.R.pts),pe=Object.keys(at.b).filter(id=>id in an.b&&at.b[id]<an.b[id]);
 if(!nv.length&&!pe.length)return;
 const el=$("#plus"),mx=innerWidth<641?1:3,quem=l=>[l.na&&up(l.a.id)&&l.a,l.nb&&up(l.b.id)&&l.b].filter(Boolean);
 el.innerHTML=nv.slice(0,mx).map((l,i)=>`<button class="av-ent" data-verent style="--i:${i}"><span class="fts">${foto(l.a)}${l.R.so?"":foto(l.b)}</span><span><strong>${l.R.nome}</strong><small>${esc(porque(l))}</small><em>${quem(l).map(p=>`${esc(curto(p))} +${l.R.pts}`).join(", ")}</em></span></button>`).join("")+(nv.length>mx?`<button class="av-ent so" data-verent style="--i:3"><span>Mais ${nv.length-mx} ${nv.length===mx+1?"combinação":"combinações"}. Ver no campo</span></button>`:"")+(pe.length?`<button class="av-ent so cai" data-verent style="--i:${Math.min(nv.length,4)}"><span>${pe.slice(0,3).map(id=>`${esc(curto(J(id)))} −${an.b[id]-at.b[id]}`).join(", ")}${pe.length>3?` e mais ${pe.length-3}`:""}: combinação desfeita.</span></button>`:"");
 somePlus(nv.length?6500:3500)}
let plusT;const somePlus=ms=>{clearTimeout(plusT);plusT=setTimeout(()=>$("#plus").replaceChildren(),ms)};

// ---- mover
function poe(id,s){const c=C(),p=J(id),ja=c.xi.findIndex(i=>igual(i,id)),b=c.banco.findIndex(i=>igual(i,id));paraEntra();marca();
 if(ja>=0)[c.xi[ja],c.xi[s]]=[c.xi[s],c.xi[ja]];
 else if(b>=0){const ant=c.xi[s];if(ant!=null&&dono(id)===s)c.dono[ant]=s;c.xi[s]=p.id;if(ant!=null)c.banco[b]=ant;else c.banco.splice(b,1)} // substituição: quem sai vai para o banco
 else{const ant=c.xi[s];if(ehZero())c.xi[s]=null;if(ehSim()&&!comprar(p)){c.xi[s]=ant;hist.pop();return}c.xi[s]=p.id}
 sel=null;pinta()}
function proBanco(id){const c=C(),p=J(id);if(noBanco(id))return;if(c.banco.length>=LIMBANCO)return aviso(`O banco já tem ${LIMBANCO} reservas. Tire alguém antes.`);marca();const xi=[...c.xi];c.xi=c.xi.map(i=>igual(i,id)?null:i);
 if(ehSim()&&!comprar(p)){c.xi=xi;hist.pop();return}c.banco.push(p.id);sel=null;pinta()}
function doBanco(id){marca();C().banco=C().banco.filter(i=>!igual(i,id));pinta()}
// reservas sugeridas: o melhor que sobrou em cada função
function sugere(){const c=C(),z=ehZero(),out=[];if(z&&c.banco==null)return[];const us=new Set(c.xi.filter(i=>i!=null).map(String)),pool=disponivel().filter(p=>ehSim()?z||tem(p):!p.alvo&&p.sit!=="sai"),fs=["GOL","ZAG","LD","LE","VOL","MEI","PE","CA","PD","ZAG","VOL","CA"];let cx=z?(c.orc-c.xi.reduce((s,i)=>s+(i!=null?preco(J(i))??0:0),0))*(c.xi.includes(null)?.25:1):0; // sem titulares fechados, usa só um quarto do caixa
 fs.forEach((f,k)=>{const p=pool.filter(p=>!us.has(String(p.id))&&enc(p,f)===0&&(!z||preco(p)<=cx/(fs.length-k))).sort((a,b)=>efet(b,f)-efet(a,f))[0];if(p){us.add(String(p.id));out.push(p.id);if(z)cx-=preco(p)}});return out}
// ocultar vale para o app inteiro e não mexe no dinheiro nem no elenco
function ocultar(ids){ids=ids.filter(i=>!oculto(i));if(!ids.length)return aviso("Ninguém novo para ocultar.");const a=[...ocultos],b=copia(S);ocultos.push(...ids);for(const k of["livre","sim","zero"]){S[k].xi=S[k].xi.map(i=>i!=null&&oculto(i)?null:i);if(S[k].banco)S[k].banco=S[k].banco.filter(i=>!oculto(i))}
 grava("ocultos",ocultos);sel=null;hist=[];refaz();aviso(ids.length===1?J(ids[0]).nome+" ocultado.":ids.length+" jogadores ocultados.",()=>{ocultos=a;S=b;grava("ocultos",ocultos);refaz()})}
function mostrar(ids){ocultos=ocultos.filter(i=>!ids.some(x=>igual(x,i)));grava("ocultos",ocultos);refaz()}
const lado=p=>!["LD","LE","PD","PE"].includes(p.pos)&&habito(p)?(habito(p)==="E"?25:75):p.pos==="LE"||p.pos==="PE"||(["ZAG","VOL","MC","MEI"].includes(p.pos)&&p.pe==="esquerdo")?25:75;
// entre dois jogadores na mesma função, canhoto vai para a esquerda
const ajeita=(xi,ss)=>{for(let i=0;i<11;i++)for(let j=i+1;j<11;j++)if(xi[i]&&xi[j]&&ss[i][0]===ss[j][0]&&(ss[i][1]-ss[j][1])*(lado(xi[i])-lado(xi[j]))<0)[xi[i],xi[j]]=[xi[j],xi[i]]};
function melhor(){const c=C();marca();const ss=slots().map(x=>x[0]),pool=disponivel().filter(p=>ehSim()?(ehZero()?!noBanco(p.id):tem(p)):!p.alvo&&p.sit!=="sai"),teto=ehZero()?c.orc-c.banco.reduce((s,i)=>s+(preco(J(i))??0),0):0;
 const xi=Array(11).fill(null),us=new Set,sc=(p,i)=>efet(p,ss[i]);
 if(ehZero()){ // começa no mais barato e melhora onde cada euro rende mais
  const ok=(p,i)=>enc(p,ss[i])===0,tot=()=>xi.reduce((s,p)=>s+(p?preco(p):0),0);
  ss.forEach((_,i)=>{const p=pool.filter(p=>!us.has(p.id)&&ok(p,i)).sort((a,b)=>preco(a)-preco(b)||nivel(b)-nivel(a))[0];if(p){xi[i]=p;us.add(p.id)}});
  if(tot()>teto){hist.pop();return aviso("Orçamento curto demais para onze jogadores.")}
  for(;;){let b=null;const t=tot();xi.forEach((a,i)=>{if(a)for(const p of pool){if(us.has(p.id)||!ok(p,i))continue;const d=preco(p)-preco(a),g=sc(p,i)-sc(a,i);if(g>0&&t+d<=teto){const r=g/Math.max(d,.05);if(!b||r>b.r)b={r,i,p}}}});if(!b)break;us.delete(xi[b.i].id);us.add(b.p.id);xi[b.i]=b.p}
 }else{
  const pares=[];ss.forEach((f,i)=>pool.forEach(p=>pares.push([sc(p,i),i,p])));pares.sort((a,b)=>b[0]-a[0]);
  for(const[,i,p]of pares)if(!xi[i]&&!us.has(p.id)){xi[i]=p;us.add(p.id)}
  for(let m=true,n=0;m&&n<50;n++){m=false;for(let i=0;i<11;i++)for(let j=i+1;j<11;j++)if(xi[i]&&xi[j]&&sc(xi[j],i)+sc(xi[i],j)>sc(xi[i],i)+sc(xi[j],j)){[xi[i],xi[j]]=[xi[j],xi[i]];m=true}}
 }
 ajeita(xi,slots());
 {const sl=slots(),z=ehZero(),cabe=a=>!z||a.reduce((s,p)=>s+(p?preco(p):0),0)<=teto,nota=a=>a.reduce((s,p,i)=>s+(p?efet(p,ss[i])-Math.abs(sl[i][1]-lado(p))/200:0),0)-a.reduce((s,p,i)=>s+(p?destoa(p,ss[i],sl)*1.5:0),0)+ent(a.map(p=>p?p.id:null),c.form).tot;
  let v=nota(xi);for(let n=0;n<25;n++){let bst=null,bv=v+1e-6;const ve=a=>{const q=nota(a);if(q>bv&&cabe(a)){bv=q;bst=a}};
   for(let i=0;i<11;i++){for(const p of pool)if(!xi.includes(p)&&enc(p,ss[i])===0){const a=[...xi];a[i]=p;ve(a)}for(let j=i+1;j<11;j++)if(xi[i]&&xi[j]&&enc(xi[i],ss[j])<2&&enc(xi[j],ss[i])<2&&!(z&&(enc(xi[i],ss[j])||enc(xi[j],ss[i])))){const a=[...xi];[a[i],a[j]]=[a[j],a[i]];ve(a)}}
   if(!bst)break;bst.forEach((p,i)=>xi[i]=p);v=bv}}
 c.xi=xi.map(p=>p?p.id:null);c.banco=c.banco.filter(i=>!noXI(i));sel=null;pinta()}
function trocaForm(f){marca();if(W&&!calmo())anima=slots().map((_,i)=>proj(...posDe(i)));const c=C(),ps=c.xi.filter(i=>i!=null).map(J),ss=FORMACOES[f].s;c.form=f;const xi=Array(11).fill(null);
 // mantém os mesmos onze, cada um onde perde menos e onde costuma jogar; no meio, o mais recuado fica de volante
 while(ps.length<11)ps.push(null);
 const de=distribui(11,(i,k)=>{const p=ps[k];return p?custo(p,ss[i][0])+Math.abs(ss[i][1]-lado(p))/50+destoa(p,ss[i][0],ss)*2:0});de.forEach((k,i)=>xi[i]=ps[k]);
 if(c.dono)for(const k in c.dono){const t=c.xi[c.dono[k]],n=t==null?-1:xi.findIndex(p=>p&&igual(p.id,t));if(n<0)delete c.dono[k];else c.dono[k]=n} // o reserva acompanha o titular
 c.xi=xi.map(p=>p?p.id:null);sel=null;pinta();anima=null;
 const fora=xi.filter((p,i)=>p&&enc(p,ss[i][0])===2);if(fora.length)aviso(`Fora de posição neste desenho: ${fora.map(p=>p.nome).join(", ")}. Troque ou use “Escalar melhor time”.`)}

// ---- fases: com a bola e sem a bola (desenhos em fases.js)
let fase="base",anima=null,faseT=null;
const PADRAO={of:"tres",def:"medio"},desenho=()=>FASES[fase][C()[fase]]||FASES[fase][PADRAO[fase]];
const fcache=new Map;
// cada um vai para o ponto mais perto que combina com a função dele; no meio, o recuo decide quem desce e quem sobe
function postos(F,form,xi=C().xi){const ch=F.nome+form+xi.join();if(fcache.has(ch))return fcache.get(ch);if(fcache.size>300)fcache.clear();const ss=FORMACOES[form].s,pt=F.linhas.flatMap((l,k)=>l.map(q=>[...q,k])),id=[...ss.keys()].filter(i=>ss[i][0]!=="GOL");
 const cst=(k,n)=>{const i=id[n],q=pt[k],L=LETRA[ss[i][0]],p=xi[i]!=null?J(xi[i]):null;let v=Math.hypot(ss[i][1]-q[0],(ss[i][2]-q[1])*.6)+(q[2][0]===L?0:q[2].includes(L)?8:45);
  if(p&&"VM".includes(L)){const a=FUNDO[q[2]];if(a!=null)v+=Math.abs(recuo(p)-a)*14;if(habito(p)&&Math.abs(q[0]-50)>5)v+=Math.abs(q[0]-lado(p))*.3}return v};
 const de=distribui(10,cst).map(n=>id[n]),o=ss.map(s=>[s[1],F.gol]);
 de.forEach((i,k)=>{let[x,y,l]=pt[k];const p=xi[i]!=null?J(xi[i]):null;
  if(p?.pos==="SA"&&Object.values(FASES.of).includes(F)&&y>74&&l.includes("P")&&Math.abs(x-50)>12){x=x<50?Math.max(x+4,27):Math.min(x-4,73);y+=5} // segundo atacante aberto na ponta entra na área com a bola
  o[i]=[x,y]});
 const z={o,linhas:F.linhas.map((_,l)=>de.filter((i,k)=>pt[k][3]===l))};fcache.set(ch,z);return z}
const posDe=i=>{const s=slots()[i];return fase==="base"?[s[1],s[2]]:postos(desenho(),C().form).o[i]};
// por onde o time ataca: soma das ações ofensivas por jogo de quem ocupa cada corredor
function corredores(){const z=[0,0,0],q=[[],[],[]];C().xi.forEach((id,i)=>{if(id==null||slots()[i][0]==="GOL")return;const p=J(id),s=STATS[p.id];if(!s?.min||s.min<200)return;const v=((s.chances||0)+(s.dribles||0)+(s.cruz||0)+(s.alvo||0))/s.min*90,x=posDe(i)[0],k=x<36?0:x>64?2:1;z[k]+=v;q[k].push([v,p])});
 const t=z[0]+z[1]+z[2];if(!t)return null;const n=z.map(v=>Math.round(v/t*100));n[1]=100-n[0]-n[2];return{n,q:q.map(l=>l.sort((a,b)=>b[0]-a[0]).slice(0,2).map(x=>x[1]))}}
const LADO=["esquerda","meio","direita"];
function pintaFase(){const ab=fase!=="base",F=ab&&desenho(),lst=(a)=>new Intl.ListFormat("pt-BR").format(a);let h=`<div class="cg"><span class="lb">Fase do jogo</span><div class="fl1"><div class="seg" role="group" aria-label="Fase do jogo">${[["base","Posição inicial"],["of","Com a bola"],["def","Sem a bola"]].map(([k,n])=>`<button data-fase="${k}" aria-pressed="${fase===k}">${n}</button>`).join("")}</div><button class="btn" id="bAnima" title="Mostra o time passando da defesa para o ataque">${sv('<path d="M7 4l13 8-13 8z"/>')}Animar</button></div>${ab?"@@":""}</div><div class="cg"><span class="lb">Reservas</span><div class="fl1"><button class="chave" role="switch" data-verres aria-checked="${verRes}"><i></i>Mostrar no campo</button><button class="btn" id="bRes">Banco <b>${C().banco.length}</b></button></div>${verRes?`<div class="fl1"><span class="lb">Ao tocar nele:</span><div class="seg" role="group" aria-label="Ao tocar ou arrastar um reserva"><button data-toca="0" aria-pressed="${!tocaLiga}">Entra no time</button><button data-toca="1" aria-pressed="${tocaLiga}">Muda de titular</button></div></div>`:""}</div>`,inf="";
 if(ab){const at=C()[fase]in FASES[fase]?C()[fase]:PADRAO[fase],us=C().xi.map((id,i)=>id!=null?{p:J(id),l:LETRA[slots()[i][0]]}:null).filter(Boolean);
  h=h.replace("@@",()=>`<div class="ops" role="group" aria-label="${fase==="of"?"Posicionamento ofensivo":"Posicionamento defensivo"}">${Object.entries(FASES[fase]).map(([k,v])=>`<button data-desenho="${k}" aria-pressed="${k===at}">${v.nome}</button>`).join("")}</div>`);inf=`<h2>${fase==="of"?"Com a bola":"Sem a bola"}: ${F.nome.toLowerCase()}</h2><p>${F.nota}${F.url?` <a href="${F.url}" target="_blank" rel="noopener">Fonte</a>`:""}</p>`;
  const co=fase==="of"&&corredores();if(co){const m=co.n.indexOf(Math.max(...co.n));inf+=`<h3>Por onde esse time ataca</h3><div class="cor">${co.n.map((n,i)=>`<div class="${i===m?"mx":""}"><b>${n}%</b> ${i===1?"pelo meio":"pela "+LADO[i]}<small>${esc(lst(co.q[i].map(curto)))||"Sem dados"}</small></div>`).join("")}</div><p class="mut">Estimativa com as chances criadas, dribles, cruzamentos e chutes no alvo de quem está escalado em cada corredor.</p>`}
  inf+=`<ul class="pede">${F.pede.map(([l,t,n])=>{const q=us.filter(u=>l.includes(u.l)&&tracos(u.p)[t]);return`<li class="${q.length?"":"nao"}">Pede ${n}: <b>${q.length?esc(lst(q.map(u=>curto(u.p)))):"ninguém escalado tem esse perfil"}</b></li>`}).join("")}</ul>`}
 $("#fase").innerHTML=h;$("#faseInfo").innerHTML=inf;$("#faseInfo").hidden=!ab}
function linhasFase(){if(fase==="base")return"";const c=C(),P=(x,y)=>proj(x,y).map(n=>+n.toFixed(1)),z=postos(desenho(),c.form);let g="";
 if(fase==="def")g=z.linhas.map(l=>{const a=l.map(posDe).sort((p,q)=>p[0]-q[0]);return a.length>1?`<polyline class="bloco" pathLength="1" points="${a.map(q=>P(...q).slice(0,2).join()).join(" ")}"/>`:""}).join("");
 else{g=slots().map((s,i)=>{const b=posDe(i);if(Math.hypot(b[0]-s[1],b[1]-s[2])<9)return"";const p=P(s[1],s[2]),q=P(...b);return`<circle cx="${p[0]}" cy="${p[1]}" r="5"/><line class="corre" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`}).join("");
  const co=corredores();if(co){const m=co.n.indexOf(Math.max(...co.n));g=co.n.map((n,i)=>{const X=[18,50,82][i],X2=[25,50,75][i],w=4+n*.011*W*.12*(W>600?1:.8),a=P(X,38),b=P([17,50,83][i],64),e=P(X2,96),hx=e[0],hy=e[1];return`<g class="rota ${i===m?"mx":""}"><path pathLength="1" stroke-width="${w.toFixed(1)}" d="M${a[0]} ${a[1]}Q${b[0]} ${b[1]} ${hx} ${hy+w*.9}"/><polygon points="${hx-w*1.05},${hy+w*1.1} ${hx+w*1.05},${hy+w*1.1} ${hx},${hy-w*.35}"/></g>`}).join("")+g}}
 return`<svg class="lfase ${anima?"entra":""}" aria-hidden="true">${g}</svg>`}
const calmo=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
// muda o desenho e faz as cartas andarem da posição antiga para a nova
function anda(f){if(W&&!calmo())anima=slots().map((_,i)=>proj(...posDe(i)));f();pintaFase();pintaCampo();anima=null}
function mudaFase(k,para=true){if(para)clearTimeout(faseT);if(k!==fase)anda(()=>fase=k)}

// ---- reservas no campo: cada um ao lado do titular da posição em que rende mais
const dono=id=>{const s=(C().dono||{})[id];return s>=0&&s<11?s:null};
const nomeSlot=s=>C().xi[s]!=null?`${curto(J(C().xi[s]))} (${slots()[s][0]})`:`vaga de ${NOMEPOS[slots()[s][0]].toLowerCase()}`;
function defineDono(id,s){const p=J(id);paraEntra();marca();const d={...(C().dono||{})};if(s==null)delete d[id];else d[id]=s;C().dono=d;const v=vista;pinta();aviso(s==null?`${curto(p)} voltou para a posição automática.`:`${curto(p)} agora é reserva de ${nomeSlot(s)}.`,()=>v===vista&&$("#bDesf").click())}
function ondeRes(){const ss=slots(),q=ss.map(()=>[]),b=C().banco.map(J);
 b.forEach(p=>{const s=dono(p.id);if(s!=null)q[s].push(p)}); // escolhidos por você vêm primeiro
 b.filter(p=>dono(p.id)==null).sort((a,b)=>setor(a)-setor(b)||nivel(b)-nivel(a)).forEach(p=>{const cst=i=>custo(p,ss[i][0])+Math.abs(ss[i][1]-lado(p))/50+[0,3,12,30][Math.min(3,q[i].length)];q[[...ss.keys()].sort((a,b)=>cst(a)-cst(b))[0]].push(p)});return q}
function alternaRes(){verRes=!verRes;grava("verReservas",verRes);pintaFase();pintaBanco();pintaCampo()}
function paraEntra(){if(entra==null)return;entra=null;liga=false;$("#entraBar").hidden=true;$$("#campo .cabe").forEach(x=>x.classList.remove("cabe"))}
// reserva escolhido no banco: falta tocar em quem sai
function chama(id,lg=false){entra=id;liga=lg;sel=null;const p=J(id),b=$("#entraBar");b.innerHTML=`${foto(p)}<span>${lg?`Toque no titular de quem <b>${esc(curto(p))}</b> vai ser reserva`:`Toque em quem sai para <b>${esc(curto(p))}</b> entrar`}</span>${lg&&dono(id)!=null?`<button class="btn" data-auto="${esc(id)}">Automático</button>`:""}<button class="btn" data-para>Cancelar</button>`;b.hidden=false;pintaCampo();pintaPainel();$("#campo").scrollIntoView({block:"center",behavior:calmo()?"auto":"smooth"})}
function substitui(id,s){const sai=C().xi[s]!=null?J(C().xi[s]):null,p=J(id),f=slots()[s][0],v=vista;poe(id,s);aviso(sai?`${curto(p)} entrou no lugar de ${curto(sai)}.`:`${curto(p)} entrou como ${NOMEPOS[f].toLowerCase()}.`,()=>v===vista&&$("#bDesf").click())}

// ---- campo em perspectiva
const K=.5;let W=800,H=700;
const proj=(x,y)=>{const t=y/100,s=1/(1+K*t),f=(1+K)/K*(1-s);return[W/2+(x-50)/100*W*.97*s,H*.965-f*H*.84,s]};
// arquibancada de São Januário em pixel art, atrás do gol
const arqU=new Map;function arq(topo){const px=Math.max(3,Math.round(W/170)),c=Math.ceil(W/px),r=Math.max(8,Math.round(topo/px)),k=c+"x"+r;if(!arqU.has(k))arqU.set(k,PIXEL.arquibancada(c,r).toDataURL());return`<image href="${arqU.get(k)}" width="${c*px}" height="${topo}" preserveAspectRatio="none" style="image-rendering:pixelated"/>`}
// bonecos: as cores de pele e cabelo vêm da foto
const corJ=new Map;let corPend=0;
function corDe(p){if(corJ.has(p.id))return corJ.get(p.id);corJ.set(p.id,null);PIXEL.cores(p.foto).then(c=>{corJ.set(p.id,c);if(c&&!corPend)corPend=requestAnimationFrame(()=>{corPend=0;if(estilo==="boneco")pintaCampo()})});return null}
function dollH(p,f){const e=enc(p,f),v=visao(p,f),nv=lente==="valor"?IC[v.k]:lente==="adapta"?barras(v.n):lente==="entrosa"?IC.elo:efet(p,f)+(noXI(p.id)?bonus(p).n:0);
 return`<span class="pb">${PIXEL.boneco(p.alt,corDe(p),f==="GOL")}</span><span class="nb"><b>${nv}</b><span>${esc(curto(p))}</span></span>${v?`<span class="pp k-${v.k}">${v.cur}</span>`:`<span class="pp f${e}">${f}${[""," ≈"," !"][e]}</span>`}${lente!=="entrosa"&&noXI(p.id)&&bonus(p).n?`<span class="bn">+${bonus(p).n}</span>`:""}`}
// carta gira mostrando o verso; boneco faz careta ou comemora
let ultimo=null;const festa=new Map;
function efeito(b,t){if(estilo==="boneco"){if(t==="entra"){festa.set(b.dataset.h,Date.now()+1300);b.classList.add("feliz");setTimeout(()=>$$(`#campo .slot.feliz[data-h="${b.dataset.h}"]`).forEach(x=>x.classList.remove("feliz")),1300)}else{b.classList.add("careta");b.animate([{opacity:1},{opacity:1,offset:.45},{opacity:0,translate:"0 24px"}],{duration:900,easing:"ease-in"}).onfinish=()=>b.remove()}return}
 const c=b.querySelector(".c");if(!c){if(t!=="entra")b.remove();return}if(!c.querySelector(".vs"))c.insertAdjacentHTML("beforeend",'<span class="vs"><svg viewBox="0 0 100 130" aria-hidden="true"><use href="#versoV"/></svg></span>');const vs=c.querySelector(".vs");
 if(t==="entra"){const o={duration:850,easing:"cubic-bezier(.3,.55,.3,1)"};c.animate([{transform:"rotateY(0deg)"},{transform:"rotateY(360deg)"}],o);vs.animate([{opacity:0},{opacity:0,offset:.25},{opacity:1,offset:.2501},{opacity:1,offset:.75},{opacity:0,offset:.7501},{opacity:0}],o)}
 else{const o={duration:700,easing:"ease-in"};c.animate([{transform:"rotateY(0deg) scale(1)",opacity:1},{transform:"rotateY(180deg) scale(.92)",opacity:1,offset:.6},{transform:"rotateY(180deg) scale(.55)",opacity:0}],o).onfinish=()=>b.remove();vs.animate([{opacity:0},{opacity:0,offset:.3},{opacity:1,offset:.3001},{opacity:1}],o)}}
function gramado(){const pt=(x,y)=>proj(x,y).slice(0,2).map(n=>n.toFixed(1)).join(),poly=a=>a.map(q=>pt(...q)).join(" ");let g="";
 for(let i=0;i<10;i++)g+=`<polygon points="${poly([[-40,i*10.6-3],[140,i*10.6-3],[140,i*10.6+7.6],[-40,i*10.6+7.6]])}" fill="${i%2?"#2c7a3f":"#256b36"}"/>`;
 const l=a=>`<polyline points="${poly(a)}"/>`,arc=(cx,cy,a,b)=>Array.from({length:41},(_,i)=>{const t=(a+(b-a)*i/40)*Math.PI/180;return[cx+13.5*Math.cos(t),cy+8.7*Math.sin(t)]});
 const topo=proj(50,103)[1];
 return`<svg aria-hidden="true"><rect width="100%" height="100%" fill="#256b36"/>${arq(topo)}${g}<g fill="none" stroke="#fffd" stroke-width="2.2" stroke-linejoin="round">${l([[0,0],[100,0],[100,100],[0,100],[0,0]])}${l([[0,50],[100,50]])}${l(arc(50,50,0,360))}${l([[20,0],[20,16],[80,16],[80,0]])}${l([[36,0],[36,5.5],[64,5.5],[64,0]])}${l([[20,100],[20,84],[80,84],[80,100]])}${l([[36,100],[36,94.5],[64,94.5],[64,100]])}${l(arc(50,10.5,39,141))}${l(arc(50,89.5,219,321))}</g></svg>`}
const APELIDO={432773:"F. Bruno",430339:"Puma",742095:"Gabriel",958598:"Robert Renan",576026:"Sosa",663319:"Marino",598629:"Bruno Duarte",135617:"Thiago Mendes",412594:"P. Henrique",1083966:"C. Barros",862574:"M. Carvalho",670201:"Piton",525287:"C. Vinícius",1257109:"L. Rodrigues",489893:"Yuri Alberto",1221773:"Ramon Rique",491705:"Colidio"};
const curto=p=>{if(APELIDO[p.id])return APELIDO[p.id];const a=p.nome.split(" ");return p.nome.length<=11||a.length===1?p.nome:a.at(-1).length<5?p.nome:a.at(-1)};
const visao=(p,f)=>lente==="valor"?tend(p):lente==="adapta"?adap(p):lente==="entrosa"?(n=>({k:n>=3?"e2":n?"e1":"e0",n,cur:n?"+"+n:"Sem bônus"}))(bonus(p).n):null;
const casaFoco=p=>!foco||(lente==="funcao"?(foco==="con"?!!p.alvo:papel(p)===foco):visao(p).k===foco);
function carta(p,f){const e=enc(p,f),v=visao(p,f),n=neg(p);
 return`<span class="c"><span class="hd">${band(p)}<i>${esc(sigla(p))}</i><b class="n">${lente==="valor"?IC[v.k]:lente==="adapta"?barras(v.n):lente==="entrosa"?IC.elo:efet(p,f)+(noXI(p.id)?bonus(p).n:0)}</b></span><span class="f">${foto(p,"ft")}</span>${p.alvo?`<span class="tj">${IC[n[0]]}<span>${CURTO[n[0]]}</span></span>`:base(p)?'<span class="bs">Base</span>':""}<span class="nm">${esc(curto(p))}</span></span>${v?`<span class="pp k-${v.k}">${v.cur}</span>`:`<span class="pp f${e}">${f}${[""," ≈"," !"][e]}</span>`}${lente!=="entrosa"&&noXI(p.id)&&bonus(p).n?`<span class="bn ${subiu.has(String(p.id))?"novo":""}">+${bonus(p).n}</span>`:""}`}
const fala=(p,f)=>`${p.nome}, ${NOMEPOS[f]}${["",", função adaptada",", fora de posição"][enc(p,f)]}, ${p.pais}, nível ${efet(p,f)}${noXI(p.id)&&bonus(p).n?` mais ${bonus(p).n} de entrosamento`:""}, ${tend(p).rot.toLowerCase()}, adaptação: ${adap(p).rot.toLowerCase()}${p.alvo?", contratação: "+TIPOS[neg(p)[0]].toLowerCase():""}${base(p)?", da base do Vasco":""}`;
const classes=p=>`${p.alvo?"alvo fx":base(p)?"fx":""} ${casaFoco(p)?"":"fora"}`;
function pintaCampo(){const el=$("#campo");el.classList.toggle("comres",verRes);W=el.clientWidth;H=el.clientHeight;if(!W)return;const c=C(),velho=new Map($$("#campo .slot[data-h]").map(b=>[b.dataset.h,b])),chave=c.form+estilo,mx=ultimo&&ultimo.c===c&&ultimo.k===chave?ultimo.xi:null,bon=estilo==="boneco",bs=Math.min(92,Math.max(57,W*.12),H*.112);
 const px2=i=>proj(...posDe(i)),elos=`<svg class="elos ${lente==="entrosa"?"on":""}" aria-hidden="true">${E().lig.filter(l=>!l.R.so).map(l=>{const a=px2(l.ia),b=px2(l.ib);return`<line data-a="${esc(l.a.id)}" data-b="${esc(l.b.id)}" class="${sel!=null&&(l.ia===sel||l.ib===sel)?"ver":""} p${l.R.pts}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`}).join("")}</svg>`;
 el.innerHTML=gramado()+linhasFase()+elos+slots().map(([f],i)=>({f,x:posDe(i)[0],y:posDe(i)[1],i})).sort((a,b)=>b.y-a.y).map(({f,x,y,i})=>{const[px,py,s]=proj(x,y),p=c.xi[i]!=null?J(c.xi[i]):null,w=Math.round(bs*(.5+.5*s)),st=`style="left:${px}px;top:${py}px;--w:${w}px;--d:${(i*.29%1.6).toFixed(2)}s" data-s="${i}"`;
 return p?`<button class="slot ${bon?"bonM":""} ${bon&&festa.get(String(p.id))>Date.now()?"feliz":""} ${classes(p)} ${entra!=null&&enc(J(entra),f)<2?"cabe":""} ${w<76?"mini2":""} ${sel===i?"sel":""}" ${st} data-h="${esc(p.id)}" aria-label="${esc(fala(p,f))}">${bon?dollH(p,f):carta(p,f)}</button>`
 :`<button class="slot vazio ${sel===i?"sel":""} ${entra!=null?"cabe":""}" ${st} aria-label="Escolher ${NOMEPOS[f]}"><span class="c">+</span><span class="pp">${f}</span></button>`}).join("");
 if(verRes){const q=ondeRes(),h=[],cw=W<420?76:W<640?92:112,ch=44,bl=$$("#campo .slot").map(b=>({i:+b.dataset.s,x:b.offsetLeft-b.offsetWidth/2,y:b.offsetTop-b.offsetHeight*.62,w:b.offsetWidth,h:b.offsetHeight})),oc=bl.map(b=>({...b}));
  // cada reserva fica no lugar mais livre em volta do titular
  const bate=(x,y)=>oc.reduce((t,o)=>t+Math.max(0,Math.min(x+cw,o.x+o.w)-Math.max(x,o.x))*Math.max(0,Math.min(y+ch,o.y+o.h)-Math.max(y,o.y)),0);
  bl.forEach(b=>{const f=slots()[b.i][0],mx=b.x+b.w/2,bx=b.y+b.h+3,dir=mx>=W/2-2?1:-1,la=d=>d>0?b.x+b.w+8:b.x-cw-4;q[b.i].forEach(p=>{const v=visao(p,f),op=[0,16,-16,32,-32].map(n=>[mx-cw/2+dir*n,bx]);
   for(const d of[dir,-dir])for(const t of[b.h-ch,b.h-ch-24,b.h*.25,0,-24])op.push([la(d),b.y+t]);op.push([mx-cw/2,bx+47]);
   const[x,y]=op.map(([x,y],k)=>[Math.max(3,Math.min(W-cw-3,x)),y,k]).filter(o=>o[1]+ch<H-2).map(o=>[...o,bate(o[0],o[1])+o[2]*6]).sort((m,n)=>m[3]-n[3])[0];oc.push({x,y,w:cw,h:ch});
   h.push(`<button class="rsv ${p.alvo?"alvo":""} ${casaFoco(p)?"":"fora"}" style="width:${cw}px;left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" data-s="${b.i}" data-entra="${esc(p.id)}" data-h="${esc(p.id)}" aria-label="Reserva: ${esc(fala(p,f))}. Colocar em campo">${foto(p)}<span><b>${esc(curto(p))}</b><i class="${v?"k-"+v.k:"e"+enc(p,f)}">${lente==="valor"?IC[v.k]:lente==="adapta"?barras(v.n):efet(p,f)}</i></span></button>`)})});el.insertAdjacentHTML("beforeend",h.join(""))}
 {const xiN=c.xi.map(i=>i==null?null:String(i));ultimo={c,k:chave,xi:xiN};
  if(mx&&!calmo()){xiN.forEach((id,i)=>{if(id&&id!==mx[i]){const b=$(`#campo .slot[data-s="${i}"]`);if(b)efeito(b,"entra")}});
   mx.forEach(id=>{if(id&&!xiN.includes(id)&&velho.has(id)){const b=velho.get(id);b.classList.add("sai");b.setAttribute("aria-hidden","true");b.tabIndex=-1;b.classList.remove("sel","cabe","over");el.append(b);efeito(b,"sai")}})}}
 if(anima)$$("#campo .slot,#campo .rsv").forEach(b=>{const i=+b.dataset.s,o=anima[i],n=px2(i);if(Math.hypot(o[0]-n[0],o[1]-n[1])>2)b.animate([{translate:`${o[0]-n[0]}px ${o[1]-n[1]}px`,scale:(.5+.5*o[2])/(.5+.5*n[2])},{translate:"0px 0px",scale:1}],{duration:1150,easing:"cubic-bezier(.45,.05,.2,1)",fill:"backwards"})})}

// ---- o que a carta mostra
function pintaLente(){const ps=[...C().xi,...(lente==="entrosa"?[]:C().banco)].filter(i=>i!=null).map(J),ct=k=>ps.filter(p=>lente==="funcao"?(k==="con"?p.alvo:papel(p)===k):visao(p).k===k).length;
 const op=lente==="funcao"?[["tit","Titular",'<i class="sw tit"></i>'],["res","Reserva",'<i class="sw res"></i>'],["con","Contratação",'<i class="sw con"></i>']]:lente==="valor"?["sobe","fica","cai"].map(k=>[k,TEND[k][0],`<span class="kk k-${k}">${IC[k]}</span>`]):lente==="entrosa"?[["e2","+3 ou mais"],["e1","+1 ou +2"],["e0","Sem bônus"]].map(([k,n])=>[k,n,`<span class="kk k-${k}">${IC.elo}</span>`]):[4,3,2,1].map(n=>["a"+n,ADAP[n],`<span class="kk k-a${n}">${barras(n)}</span>`]);
 $("#lente").innerHTML=`<div class="cg"><span class="lb">Jogadores como</span><div class="seg" role="group" aria-label="Jogadores como">${[["carta","Carta"],["boneco","Boneco"]].map(([k,n])=>`<button data-estilo="${k}" aria-pressed="${estilo===k}">${n}</button>`).join("")}</div></div><div class="cg"><span class="lb">${estilo==="boneco"?"O que o boneco mostra":"O que a carta mostra"}</span><div class="seg" role="group" aria-label="O que a carta mostra">${[["funcao","Função"],["valor","Valorização"],["adapta","Adaptação"],["entrosa","Entrosamento"]].map(([k,n])=>`<button data-lente="${k}" aria-pressed="${lente===k}">${n}</button>`).join("")}</div></div><div class="cg"><span class="lb">Destacar no campo</span><div class="lgd">${op.map(([k,n,i])=>`<button data-foco="${k}" aria-pressed="${foco===k}">${i}${n} <b>${ct(k)}</b></button>`).join("")}</div></div>
 <p class="mut">${lente==="funcao"?estilo==="boneco"?"Placa preta: já é do Vasco. Placa branca: contratação. Arraste um boneco para trocá-lo de lugar.":"Carta preta: já é do Vasco. Carta branca com tarja: contratação.":lente==="valor"?"Estimativa do app para os próximos 12 meses, por idade, última avaliação no Transfermarkt e minutos jogados.":lente==="entrosa"?`Entrosamento do time: ${notaEnt(E())} de 100. As linhas ligam quem combina; passe o mouse ou toque em um jogador para ver o motivo.`:"Quem já joga a Série A ou tem minutos pelo Vasco rende antes. Quem vem de liga mais fraca costuma demorar."}</p>`}

// ---- banco de reservas
const SETB=[["Goleiros",["GOL"]],["Zagueiros",["ZAG"]],["Laterais direitos",["LD"]],["Laterais esquerdos",["LE"]],["Volantes e meias centrais",["VOL","MC"]],["Meias ofensivos",["MEI"]],["Pontas",["PD","PE"]],["Centroavantes e segundos atacantes",["SA","CA"]]];
const setor=p=>SETB.findIndex(g=>g[1].includes(p.pos));
function pintaBanco(){const qs=ondeRes(),autoDe=id=>{const i=dono(id)==null?qs.findIndex(l=>l.some(p=>igual(p.id,id))):-1;return i<0?"Automático":nomeSlot(i)+", automático"},ordS=[...slots().keys()].sort((a,b)=>slots()[a][2]-slots()[b][2]),c=C(),b=c.banco.map(J).sort((x,y)=>setor(x)-setor(y));
 let h=`<div class="bh"><div><h2>Reservas</h2><p class="mut">${b.length} de ${LIMBANCO}. Em “Reserva de”, escolha de quem cada um é reserva.</p></div><div class="row"><button class="btn" data-verres="1" aria-pressed="${verRes}">${verRes?"Esconder do campo":"Mostrar no campo"}</button><button class="btn p" id="bAbre" aria-expanded="${abreBanco}">${abreBanco?"Fechar escolha":"Escolher por posição"}</button><button class="btn" id="bSug">Sugerir reservas</button></div></div><div class="fila">${b.map(p=>`<div class="rbw"><button class="slot rb ${classes(p)}" style="--w:88px" data-b="${esc(p.id)}" data-h="${esc(p.id)}" aria-label="Reserva: ${esc(fala(p,p.pos))}">${carta(p,p.pos)}</button><button class="btn" data-chama="${esc(p.id)}" aria-label="Pôr ${esc(p.nome)} em campo">Pôr em campo</button><label>Reserva de<select data-dono="${esc(p.id)}" aria-label="${esc(p.nome)} é reserva de"><option value="">${esc(autoDe(p.id))}</option>${ordS.map(i=>`<option value="${i}" ${dono(p.id)===i?"selected":""}>${esc(nomeSlot(i))}</option>`).join("")}</select></label></div>`).join("")||'<p class="mut vz">Banco vazio. Escolha por posição ou arraste um jogador até aqui.</p>'}</div>`;
 if(abreBanco){const pool=disponivel().filter(p=>!noXI(p.id)&&(ehSim()?ehZero()||tem(p):!p.alvo||noBanco(p.id)));
  h+=`<div class="esc">${SETB.map(([n,ps])=>{const t=c.xi.filter(i=>i!=null).map(J).filter(p=>ps.includes(p.pos)),l=pool.filter(p=>ps.includes(p.pos)).sort((x,y)=>nivel(y)-nivel(x)),q=l.filter(p=>noBanco(p.id)).length;
   return`<section><h3>${n}</h3><p class="mut">${t.length?`Titular: ${t.map(p=>esc(curto(p))).join(", ")}`:"Sem titular de origem"}. ${q} no banco</p>${l.map(p=>`<button class="rc" data-res="${esc(p.id)}" data-h="${esc(p.id)}" aria-pressed="${noBanco(p.id)}">${foto(p)}<span><strong>${esc(p.nome)}</strong><small>${band(p)} ${idade(p)} anos, nível ${nivel(p)}${ehZero()?", "+eur(preco(p)):""}${base(p)?", base":""}</small></span><i class="ck"></i></button>`).join("")||'<p class="mut">Nenhuma opção. É uma posição para reforçar.</p>'}</section>`}).join("")}</div>`}
 $("#banco").innerHTML=h;if($("#bRes"))$("#bRes b").textContent=b.length}

// arrastar: cartão no campo, ou linha da lista com o mouse
let dr=null,engole=false;
const alvoEm=(x,y)=>document.elementFromPoint(x,y)?.closest?.(".slot[data-s],.rsv,#banco");
const limpaOver=()=>$$(".over").forEach(x=>x.classList.remove("over"));
document.addEventListener("pointerdown",e=>{const s=e.target.closest(".slot"),l=e.target.closest(".lin[data-id]");if(e.button)return;
 const rc=e.target.closest(".rc");$("#hc").hidden=true;
 const rv=e.target.closest(".rsv");if(rv)dr={id:rv.dataset.entra,lg:tocaLiga,x:e.clientX,y:e.clientY};
 else if(s?.dataset.b)dr={id:s.dataset.b,x:e.clientX,y:e.clientY};
 else if(rc&&e.pointerType==="mouse")dr={id:rc.dataset.res,x:e.clientX,y:e.clientY};
 else if(s&&C().xi[+s.dataset.s]!=null)dr={id:C().xi[+s.dataset.s],x:e.clientX,y:e.clientY};
 else if(l&&e.pointerType==="mouse"&&!e.target.closest(".mini"))dr={id:l.dataset.id,x:e.clientX,y:e.clientY}});
document.addEventListener("pointermove",e=>{if(!dr)return;if(!dr.g){if(Math.hypot(e.clientX-dr.x,e.clientY-dr.y)<8)return;dr.g=document.createElement("div");const bp=J(dr.id);if(estilo==="boneco"){dr.g.className="fant fbon";dr.g.innerHTML=PIXEL.boneco(bp.alt,corDe(bp),false,1);$$("#campo .slot.bonM").forEach(b=>{if(b.dataset.h===String(dr.id))b.classList.add("careta")})}else{dr.g.className="fant";dr.g.innerHTML=foto(bp,"")}document.body.append(dr.g)}
 dr.g.style.left=e.clientX+"px";dr.g.style.top=e.clientY+"px";limpaOver();alvoEm(e.clientX,e.clientY)?.classList.add("over")});
const solta=e=>{if(!dr)return;const d=dr;dr=null;if(!d.g)return;d.g.remove();$$("#campo .slot.careta:not(.sai)").forEach(b=>b.classList.remove("careta"));engole=true;setTimeout(()=>engole=false,60);limpaOver();const a=e.type==="pointerup"&&alvoEm(e.clientX,e.clientY);if(a?.id==="banco")proBanco(d.id);else if(a&&a.dataset.entra!==String(d.id))d.lg?defineDono(d.id,+a.dataset.s):poe(d.id,+a.dataset.s)};
document.addEventListener("pointerup",solta);document.addEventListener("pointercancel",solta);
document.addEventListener("dragstart",e=>e.preventDefault());

// ---- painel lateral
const norm=s=>String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().trim();
const situ=p=>p.alvo?`${p.clube}${p.etapa?", "+ETAPAS[p.etapa].toLowerCase():""}`:{sai:"De saída",comprar:"Permanência a definir","":"Do elenco"}[p.sit];
function linha(p,f){const pp=papel(p),v=ehSim()?preco(p):p.valor,vi=visao(p,f),n=neg(p);
 const det=!ehSim()?eur(v):!ehZero()&&tem(p)?(p.id in C().compras?"Contratado":"Do elenco"):v==null?"Sem preço":eur(v);
 return`<div class="lin" data-id="${esc(p.id)}" data-h="${esc(p.id)}">${foto(p)}<button class="pick" data-pick="${esc(p.id)}"><strong>${esc(p.nome)}</strong><small>${band(p)} ${p.pos}, ${idade(p)} anos. ${esc(det)}</small>${pp||base(p)||n?`<span class="selos">${pp?`<span class="sl ${pp}">${pp==="tit"?"Titular":"Reserva"}</span>`:""}${base(p)?'<span class="sl bas">Base</span>':""}${n?`<span class="sl ${p.alvo?"con":""}">${IC[n[0]]}${TIPOS[n[0]]}</span>`:""}</span>`:""}</button><span class="nv ${vi?"k-"+vi.k:""}">${lente==="valor"?IC[vi.k]:lente==="adapta"?barras(vi.n):lente==="entrosa"?vi.n?"+"+vi.n:"–":f?`${efet(p,f)}${bonus(p).n?`<small class="up">+${bonus(p).n}</small>`:""}`:nivel(p)}</span><button class="olho" data-oc="${esc(p.id)}" aria-label="Ocultar ${esc(p.nome)}" title="Ocultar">${IC.naoOlho}</button></div>`}
function pintaPainel(){const c=C(),f=sel!=null?slots()[sel][0]:null,p=sel!=null&&c.xi[sel]!=null?J(c.xi[sel]):null,n=norm(busca),ref=ehSim()&&!ehZero(),op=Object.keys(ENCAIXE);
 let l=disponivel().filter(q=>(fonte==="elenco")===(ref?tem(q):!q.alvo));
 if(n)l=l.filter(q=>norm(q.nome+" "+q.pos+" "+NOMEPOS[q.pos]+" "+q.clube).includes(n));
 if(f)l=l.filter(q=>q!==p&&(n||enc(q,f)<2)).sort((a,b)=>efet(b,f)+bonus(b).n-efet(a,f)-bonus(a).n);else l.sort((a,b)=>op.indexOf(a.pos)-op.indexOf(b.pos)||nivel(b)-nivel(a));
 const cab=p?`<div class="sel-j">${foto(p)}<div><h3>${esc(p.nome)}</h3><p class="mut">${NOMEPOS[p.pos]}, ${idade(p)} anos. ${eur(p.valor)}${enc(p,f)?`. Como ${NOMEPOS[f].toLowerCase()}, perde ${pena(p,f)} de nível`:""}</p></div></div><div class="row"><button class="btn p" data-ficha="${esc(p.id)}">Ver ficha</button><button class="btn" data-pb="${esc(p.id)}">Mandar para o banco</button><button class="btn" id="bTira">Tirar</button><button class="btn" data-oc="${esc(p.id)}">Ocultar</button><button class="btn" id="bFecha">Fechar</button></div>${selos(p)}${blocoEnt(p,true)}<details class="dd" ${innerWidth<=1020?"open":""}><summary>Pontos fortes e taxas</summary>${dados(p)}</details><h3>Opções para ${NOMEPOS[f].toLowerCase()}</h3>`
 :f?`<h3>Escolha: ${NOMEPOS[f].toLowerCase()}</h3><div class="row"><button class="btn" id="bFecha">Cancelar</button></div>`:`<div><h3>Jogadores</h3><p class="mut">Toque em uma posição do campo para ver opções, ou arraste um jogador até ela. Passe o mouse para ver os dados; o olho riscado oculta.</p></div>`;
 const ab=$("#busca")&&$("#busca")===document.activeElement;
 $("#painel").innerHTML=cab+`<div class="seg"><button data-fonte="elenco" aria-pressed="${fonte==="elenco"}">${ref?"Meu elenco":"Vasco"}</button><button data-fonte="alvos" aria-pressed="${fonte==="alvos"}">${ref?"Contratar":"Especulações"}</button></div><input id="busca" type="search" placeholder="Buscar nome, posição ou clube" aria-label="Buscar jogador" value="${esc(busca)}"><div class="lista">${l.map(q=>linha(q,f)).join("")||'<p class="mut" style="padding:12px 6px">Ninguém encontrado aqui. Tente a outra aba.</p>'}</div>`;
 if(ab)$("#busca").focus()}

// ---- caixa do simulador
function pintaCaixa(){const el=$("#caixa");el.hidden=!ehSim();if(!ehSim())return;const c=C(),z=ehZero(),t=c.orc+receita(),g=gasto(),s=saldo();
 el.innerHTML=`<div><span class="mut">Disponível</span><div id="saldo" class="${s<0?"neg":""}">${eurS(s)}</div><span class="mut">${brl(s)}</span></div>
 <div><div class="trilho"><i style="width:${t?Math.min(100,g/t*100):0}%"></i></div><p class="mut" style="margin-top:6px">${eurS(g)} gastos de ${eurS(t)}${receita()?`, com ${eurS(receita())} em vendas`:""}</p>
 <div class="fichas">${z?"":Object.entries(c.compras).map(([i,v])=>`<button data-desf="${esc(i)}" aria-label="Desfazer contratação de ${esc(J(i)?.nome)}">+ ${esc(J(i)?.nome)}, ${eur(v)} ×</button>`).join("")+Object.entries(c.vendas).map(([i,v])=>`<button data-desv="${esc(i)}" aria-label="Desfazer venda de ${esc(J(i)?.nome)}">− ${esc(J(i)?.nome)}, ${eur(v)} ×</button>`).join("")}</div></div>
 <div style="display:grid;gap:8px"><div class="seg"><button data-modo="sim" aria-pressed="${!z}">Reforçar o elenco</button><button data-modo="zero" aria-pressed="${z}">Montar do zero</button></div>
 <div class="row" style="align-items:end"><label style="width:130px">Orçamento (€ mi)<input id="orc" type="number" min="0" step="1" value="${c.orc}"></label><button class="btn" id="bEspn" title="Orçamento inicial para 2027 noticiado pela ESPN">€ 20 mi (ESPN)</button><button class="btn" id="bSort">Sortear</button></div></div>`}

// ---- leitura do time
const SET={Gol:["GOL"],Defesa:["ZAG","LD","LE","ALD","ALE"],Meio:["VOL","MC","MEI","MD","ME"],Ataque:["PD","PE","SA","CA"]};
const forca=(xi,form)=>{const o={};for(const k in SET){const a=FORMACOES[form].s.map((s,i)=>SET[k].includes(s[0])&&xi[i]!=null?efet(J(xi[i]),s[0])+ent(xi,form).bon[i]:null).filter(v=>v!=null);o[k]=a.length?a.reduce((x,y)=>x+y)/a.length:null}return o};
function leitura(){const c=C(),ss=slots(),t=c.xi.map((i,k)=>i!=null?{p:J(i),f:ss[k][0],x:ss[k][1]}:null).filter(Boolean),o=[];if(!t.length){$("#leitura").innerHTML="<h2>Escale alguém para ver a leitura do time</h2>";return}
 const now=forca(c.xi,c.form),ref=forca(ULTIMO_JOGO,"4-2-3-1"),ps=t.map(x=>x.p),md=ps.reduce((s,p)=>s+idade(p),0)/ps.length,val=ps.reduce((s,p)=>s+(p.valor||0),0),est=[...ps,...c.banco.map(J)].filter(p=>p.pais!=="Brasil"),casa=ps.filter(p=>!p.alvo),gl=casa.reduce((s,p)=>s+p.gols,0),as=casa.reduce((s,p)=>s+p.assist,0);
 const nm=a=>new Intl.ListFormat("pt-BR").format(a.map(x=>x.p.nome));
 if(t.length<11)o.push(`Faltam ${11-t.length} jogadores para fechar o time.`);
 const fora=t.filter(x=>enc(x.p,x.f)===2),ad=t.filter(x=>enc(x.p,x.f)===1);
 if(fora.length)o.push(`${nm(fora)}: fora de posição. É onde o time mais perde.`);if(ad.length)o.push(`${nm(ad)}: em função adaptada, com perda pequena.`);
 const z=t.filter(x=>x.f==="ZAG").sort((a,b)=>a.x-b.x);if(z.length>1&&z[0].p.pe==="direito")o.push(`${z[0].p.nome} é destro no lado esquerdo da zaga, o que dificulta a saída de bola por ali.`);
 const inv=t.filter(x=>(x.f==="PD"&&x.p.pe==="esquerdo")||(x.f==="PE"&&x.p.pe==="direito"));if(inv.length)o.push(`${nm(inv)}: pé invertido na ponta. Tende a cortar para dentro e deixar o corredor para o lateral.`);
 {const vs=t.filter(x=>x.f==="VOL"),ms=t.filter(x=>x.f==="MC"&&doMeio(x.p)).sort((a,b)=>recuo(a.p)-recuo(b.p));if(vs.length===1&&ms[0]&&doMeio(vs[0].p)&&recuo(vs[0].p)-recuo(ms[0].p)>.5)o.push(`${ms[0].p.nome} joga mais recuado que ${vs[0].p.nome}: renderia mais como o volante deste desenho.`)}
 if(!t.some(x=>["PD","PE","MD","ME"].includes(x.f)))o.push("Sem pontas: a largura depende dos laterais ou alas.");
 const cr=t.filter(x=>!x.p.alvo&&x.p.assist>=5);if(cr.length)o.push(`${nm(cr)}: cinco ou mais assistências pelo Vasco em 2026.`);
 if(est.length>META.limiteEstrangeiros)o.push(`${est.length} estrangeiros entre titulares e reservas. O limite noticiado para 2027 é de ${META.limiteEstrangeiros} por partida.`);else if(est.length>=5)o.push(`${est.length} das ${META.limiteEstrangeiros} vagas de estrangeiro por partida em 2027 já estão ocupadas por titulares e reservas.`);
 const up=ps.filter(p=>tend(p).k==="sobe"),dn=ps.filter(p=>tend(p).k==="cai");o.push(`${up.length} dos titulares tendem a valorizar e ${dn.length} a desvalorizar em 12 meses.`);
 const le=t.filter(x=>adap(x.p).n<=2);if(le.length)o.push(`${nm(le)}: precisa de tempo até render. Vale ter alguém adaptado pronto para a mesma função.`);else if(t.length===11)o.push("Todos os titulares já estão adaptados ou jogam a Série A: o time pode render desde o começo.");
 const sb=SETB.filter(g=>!c.banco.some(i=>g[1].includes(J(i).pos))).map(g=>g[0].toLowerCase());if(c.banco.length&&sb.length)o.push(`Sem reserva de origem para: ${sb.join(", ")}.`);
 const vv=t.filter(x=>idade(x.p)>=32&&x.f!=="GOL");if(vv.length)o.push(`${nm(vv)}: 32 anos ou mais. Vale ter reserva pronto.`);
 const k=Object.entries(now).filter(x=>x[1]!=null).sort((a,b)=>a[1]-b[1]);if(k.length>1)o.push(`Setor mais fraco pelo índice: ${k[0][0].toLowerCase()}. Mais forte: ${k.at(-1)[0].toLowerCase()}.`);
 const e=E(),pool=disponivel().filter(p=>!noXI(p.id)&&(ehSim()?ehZero()?noBanco(p.id):tem(p):!p.alvo&&p.sit!=="sai"));let dica=null;
 ss.forEach(([f],i)=>{if(c.xi[i]==null)return;const sai=J(c.xi[i]);for(const p of pool)if(enc(p,f)===0){const xi=[...c.xi];xi[i]=p.id;const g=ent(xi,c.form).tot-e.tot,d=efet(p,f)-efet(sai,f);if(g>0&&g+d>0&&(!dica||g+d>dica.g+dica.d))dica={g,d,p,sai,i}}});
 const sem=t.filter(x=>!bonus(x.p).n);
 $("#leitura").innerHTML=`<div class="kp"><div><b>${num(md)}</b><span class="mut">anos de idade média</span></div><div><b>€ ${num(val)} mi</b><span class="mut">em valor de mercado</span></div><div><b>${est.length} de ${META.limiteEstrangeiros}</b><span class="mut">vagas de estrangeiro usadas</span></div><div><b>${gl} + ${as}</b><span class="mut">gols e assistências pelo Vasco em 2026</span></div></div>
 <div><h2>Força por setor</h2>${Object.keys(SET).map(s=>{const v=now[s],r=ref[s],d=v==null?null:Math.round(v)-Math.round(r);return`<div class="set"><span>${s}</span><div class="t"><i style="width:${v||0}%"></i><u style="left:${r}%"></u></div><span><b>${v==null?"–":Math.round(v)}</b> <span class="mut">${d==null?"":d>0?"+"+d:d<0?"−"+-d:"igual"}</span></span></div>`}).join("")}<p class="mut" style="margin-top:12px">Índice do app, de 0 a 100. O traço branco é o time que venceu o Vitória por 3 a 0 em 02/12.</p></div>
 <div><h2>Como esse time pode funcionar</h2><ul class="obs">${o.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>
 <div class="entt"><div class="bh"><div><h2>Entrosamento: ${notaEnt(e)} de 100</h2><p class="mut">Os bônus somam no nível de cada jogador e na força por setor.</p></div><button class="btn" data-verent>Ver no campo</button></div>
 ${dica?`<div class="dica"><span><b>${esc(dica.p.nome)}</b> no lugar de ${esc(dica.sai.nome)}: +${dica.g} de entrosamento no time e ${dica.d>0?"+"+dica.d+" de nível":dica.d<0?"−"+-dica.d+" de nível":"mesmo nível"}.</span><button class="btn p" data-troca="${esc(dica.p.id)}" data-pos="${dica.i}">Fazer a troca</button></div>`:""}
 <div class="duplas">${[...e.lig].sort((a,b)=>b.R.pts-a.R.pts).map(l=>`<div><span class="fts">${foto(l.a)}${l.R.so?"":foto(l.b)}</span><p><strong>${l.R.nome} <b class="pl">+${l.R.pts}</b></strong>${esc(porque(l))}</p></div>`).join("")||'<p class="mut">Nenhuma combinação ainda.</p>'}</div>
 ${sem.length?`<p class="mut">Sem bônus: ${esc(nm(sem))}.</p>`:""}<p class="mut">Pontuação deste app, com base em: ${FONTES_ENT.map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join("; ")}.</p></div>`}

// ---- especulações
function pintaEsp(){const tt=[...ALVOS,...novos].filter(p=>!oculto(p.id)),l=tt.filter(p=>!tipoEsp||neg(p)[0]===tipoEsp).sort((a,b)=>b.etapa-a.etapa);
 $("#filtro").innerHTML=`<button data-tipo="" aria-pressed="${!tipoEsp}">Todos <b>${tt.length}</b></button>`+Object.keys(TIPOS).map(k=>[k,tt.filter(p=>neg(p)[0]===k).length]).filter(x=>x[1]).map(([k,n])=>`<button data-tipo="${k}" aria-pressed="${tipoEsp===k}">${IC[k]}${TIPOS[k]} <b>${n}</b></button>`).join("");
 $("#esp").innerHTML=l.map(p=>{const n=neg(p),t=tend(p),a=adap(p),F=FORTES[p.id];return`<article class="al"><div class="tarja t-${n[0]}">${IC[n[0]]}<b>${TIPOS[n[0]]}</b><span>${esc(n[1])}</span></div><div class="h" data-h="${esc(p.id)}">${foto(p)}<div class="tx"><h3>${esc(p.nome)}</h3><p class="mut">${band(p)} ${esc(p.pais)}<br>${NOMEPOS[p.pos]}, ${idade(p)} anos<br>${esc(p.clube)}</p></div></div><div class="b">${F?`<p class="tg">${F[0].map(x=>`<b>${esc(x.replace("#",""))}</b>`).join("")}</p>`:""}<div class="duo"><div class="k-${t.k}">${IC[t.k]}<b>${t.rot}</b></div><div class="k-${a.k}">${barras(a.n)}<b>${a.rot}</b></div></div><p class="mut">${esc(a.pq.join(". "))}.</p><div><div class="et">${[1,2,3,4,5].map(i=>`<i class="${i<=p.etapa?"on":""}"></i>`).join("")}</div><p style="font-weight:600;margin-top:6px">${ETAPAS[p.etapa]||"Adicionado por você"}</p></div><div class="val"><div><span class="mut">Valor de mercado</span><b>${eur(p.valor)}</b></div><div><span class="mut">Preço no simulador</span><b>${p.preco==null?"A definir":eur(p.preco)}</b></div></div><p>${esc(p.nota)} ${p.url?`<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.fonte)}, ${esc(p.data)}</a>`:""}</p><div class="row"><button class="btn p" data-testa="${esc(p.id)}">Testar no campo</button><button class="btn" data-ficha="${esc(p.id)}">Ficha</button><button class="btn" data-oc="${esc(p.id)}">Ocultar</button>${novos.includes(p)?`<button class="btn" data-apaga="${esc(p.id)}">Remover</button>`:""}</div></div></article>`}).join("")||'<p class="mut">Ninguém com esse tipo de negócio.</p>'}

// ---- elenco
let ord=["valor",-1];
const COL=[["nome","Jogador"],["pos","Posição"],["idade","Idade"],["contrato","Contrato"],["valor","Valor"],["jogos","Jogos"],["gols","Gols"],["assist","Assist."],["min","Minutos"],["tend","Valor em 12 meses"],["adap","Adaptação"],["nivel","Nível"]];
const cel=(p,k)=>k==="idade"?idade(p):k==="nivel"?nivel(p):k==="tend"?tend(p).n:k==="adap"?adap(p).n+p.min/1e5:k==="contrato"?p.contrato.split("/").reverse().join(""):p[k];
function pintaTab(){const l=ELENCO.filter(p=>!oculto(p.id)).sort((a,b)=>{const x=cel(a,ord[0])??-1,y=cel(b,ord[0])??-1;return(typeof x==="string"?x.localeCompare(y,"pt"):x-y)*ord[1]});
 $("#tab").innerHTML=`<table><thead><tr>${COL.map(([k,n])=>`<th aria-sort="${ord[0]===k?(ord[1]>0?"ascending":"descending"):"none"}"><button data-ord="${k}">${n}${ord[0]===k?(ord[1]>0?" ↑":" ↓"):""}</button></th>`).join("")}</tr></thead><tbody>${l.map(p=>`<tr>${COL.map(([k])=>k==="nome"?`<td><button data-ficha="${p.id}" data-h="${p.id}">${foto(p)}${band(p)}${esc(p.nome)}${base(p)?'<span class="sl bas">Base</span>':""}</button></td>`:`<td>${k==="valor"?eur(p.valor):k==="contrato"?p.contrato:k==="min"?num(p.min,0):k==="tend"?`<span class="kk k-${tend(p).k}">${IC[tend(p).k]}${tend(p).cur}</span>`:k==="adap"?`<span class="kk k-${adap(p).k}">${barras(adap(p).n)}${adap(p).cur}</span>`:cel(p,k)}</td>`).join("")}</tr>`).join("")}</tbody></table>`}
function pintaDisp(){const el=$("#disp"),w=el.clientWidth,h=el.clientHeight;if(!w)return;const l=46,b=34,X=a=>l+18+(a-18.5)/(35.2-18.5)*(w-l-44),Y=v=>h-b-14-Math.sqrt(v/16)*(h-b-34);
 const rot=w>700?[958598,957461,891353,288415,135617,1221773]:[958598,891353,288415];
 el.innerHTML=`<svg aria-hidden="true"><g stroke="#3a3a3e">${[0,1,5,10,15].map(v=>`<line x1="${l}" x2="${w}" y1="${Y(v)}" y2="${Y(v)}"/>`).join("")}</g><g fill="#b9b7b2" font-size="13">${[0,1,5,10,15].map(v=>`<text x="${l-8}" y="${Y(v)+4}" text-anchor="end">${v?"€ "+v:"0"}</text>`).join("")}${[20,23,26,29,32,35].map(a=>`<text x="${X(a)}" y="${h-4}" text-anchor="middle">${a}${a===20?" anos":""}</text>`).join("")}</g></svg>`+ELENCO.filter(p=>p.valor!=null&&!oculto(p.id)).sort((a,b)=>a.valor-b.valor).map(p=>{const st=`style="left:${X(idadeD(p))}px;top:${Y(p.valor)}px"`,r=`${idade(p)} anos, ${eur(p.valor)}`;return`<button data-ficha="${p.id}" data-h="${p.id}" aria-label="${esc(p.nome)}, ${r}" ${st}>${foto(p)}</button>${rot.includes(p.id)&&!oculto(p.id)?`<span class="r ${p.id===958598?"e":p.id===957461?"d":""}" ${st}>${esc(p.nome)}</span>`:""}`}).join("")}

// ---- ficha
let fid=null,cid=null;
const p90=p=>!p.alvo&&p.min>=270?(p.gols+p.assist)/p.min*90:null;
function ficha(id,cmp){const p=J(id);if(!p)return;fid=id;const ig=todos().filter(q=>q!==p&&q.pos===p.pos).sort((a,b)=>nivel(b)-nivel(a));cid=cmp??ig[0]?.id;const q=cid!=null?J(cid):null,pm=PERMANENCIA[p.id],ex=extras[norm(p.nome)]||{},nt=p.nota||pm?.nota,url=p.url||pm?.url;
 const d=[["Nível",nivel(p)],["Idade",idade(p)+" anos"],["Altura",p.alt?p.alt.toFixed(2).replace(".",",")+" m":null],["Pé",p.pe],["Nacionalidade",p.pais],["Contrato até",p.contrato],["Valor de mercado",eur(p.valor)],...(p.alvo?[]:[["Jogos em 2026",p.jogos],["Gols",p.gols],["Assistências",p.assist],["Minutos",num(p.min,0)],["Dos minutos possíveis",num(p.min/META.minutosTemporada*100,0)+"%"],["Gol ou assist. por 90 min",p90(p)==null?null:num(p90(p),2)]]),...Object.entries(ex)].filter(x=>x[1]!=null&&x[1]!=="");
 const M=q?[["Nível",nivel,v=>v,100],["Valor",x=>x.valor,eur],["Idade",idade,v=>v+" anos"],["Altura",x=>x.alt,v=>v.toFixed(2).replace(".",",")+" m"],["Minutos",x=>x.alvo?null:x.min,v=>num(v,0)],["Gol ou assist. por 90 min",p90,v=>num(v,2)]].filter(m=>m[1](p)!=null&&m[1](q)!=null):[];
 $("#ficha").innerHTML=`<div class="fh">${foto(p)}<div class="tx"><h2>${esc(p.nome)}</h2><p>${NOMEPOS[p.pos]}${p.num?", camisa "+p.num:""}</p><p class="mut">${band(p)} ${esc(p.pais)}. ${esc(situ(p))}</p></div><button class="mini" data-x style="margin:10px;background:#0c0c0d">Fechar</button></div><div class="fb">
 ${selos(p)}<div class="row">${["livre","sim"].includes(vista)?noBanco(p.id)?`<button class="btn p" data-chama="${esc(p.id)}">Pôr em campo</button><button class="btn" data-tb="${esc(p.id)}">Tirar do banco</button>`:ehSim()&&!ehZero()&&!tem(p)?"":`<button class="btn" data-pb="${esc(p.id)}">Pôr no banco</button>`:""}<button class="btn" data-${oculto(p.id)?"mo":"oc"}="${esc(p.id)}">${oculto(p.id)?"Mostrar de novo":"Ocultar jogador"}</button></div>
 ${blocoEnt(p,true)}<div class="fd"><div>${dados(p)}${mapaH(p)}${FORTES[p.id]?.[1]?`<p><a href="${esc(FORTES[p.id][1])}" target="_blank" rel="noopener">Matéria sobre o estilo de jogo</a></p>`:""}</div><div class="pqs"><h3 class="k-${tend(p).k}">${IC[tend(p).k]}${tend(p).rot}</h3><ul>${tend(p).pq.map(x=>`<li>${esc(x)}</li>`).join("")}</ul><h3 class="k-${adap(p).k}">${barras(adap(p).n)}${adap(p).rot}</h3><ul>${adap(p).pq.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>${neg(p)?`<h3>${IC[neg(p)[0]]}${TIPOS[neg(p)[0]]}</h3><p class="mut">${esc(neg(p)[1])}</p>`:""}<p class="mut">Valorização e adaptação são estimativas deste app.</p></div></div>
 ${nt?`<p>${esc(nt)} ${url?`<a href="${esc(url)}" target="_blank" rel="noopener">Fonte</a>`:""}</p>`:""}
 ${ehSim()?`<div><h3>No simulador</h3><div class="row" style="align-items:end;margin-top:8px"><label style="width:150px">Preço (€ mi)<input id="pNeg" type="number" min="0" step="any" value="${preco(p)??""}"></label>${ehZero()?`<button class="btn" data-preco="${esc(p.id)}">Salvar preço</button>`:p.sit==="sai"?`<span class="mut">De saída do clube, fora da simulação de 2027.</span>`:tem(p)?`<button class="btn" data-vende="${esc(p.id)}">${p.id in C().compras?"Desfazer contratação":"Vender"}</button>`:`<button class="btn p" data-compra="${esc(p.id)}">Contratar</button>`}</div></div>`:""}
 <dl>${d.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>
 ${q?`<div><h3>Comparar</h3><select id="cmp" aria-label="Comparar com" style="margin:8px 0">${ig.map(x=>`<option value="${esc(x.id)}" ${x===q?"selected":""}>${esc(x.nome)} (${esc(x.clube)})</option>`).join("")}</select><div class="leg"><span>${esc(p.nome)}</span><span>${esc(q.nome)}</span></div><div class="cmp">${M.map(([n,g,f,mx])=>{const a=g(p),b=g(q),m=mx||Math.max(a,b)||1;return`<span class="mut">${n}</span><div class="bs"><div><i style="width:${a/m*100}%"></i>${f(a)}</div><div><i style="width:${b/m*100}%"></i>${f(b)}</div></div>`}).join("")}</div></div>`:""}
 <p class="row">${/^\d+$/.test(p.id)?`<a href="https://www.transfermarkt.com.br/x/profil/spieler/${p.id}" target="_blank" rel="noopener">Transfermarkt</a>`:""}<a href="https://www.google.com/search?q=${encodeURIComponent("site:sofascore.com "+p.nome+" "+p.clube)}" target="_blank" rel="noopener">Buscar no SofaScore</a><a href="https://www.google.com/search?q=${encodeURIComponent("Footstats "+p.nome+" "+p.clube)}" target="_blank" rel="noopener">Buscar no Footstats</a></p></div>`;
 if(!$("#ficha").open)$("#ficha").showModal()}

// ---- geral
const deVista=h=>h[0]===vista;
function pinta(){paraEntra();if(C().banco==null)C().banco=sugere();if(C().dono)for(const k in C().dono)if(!noBanco(k))delete C().dono[k];salva();novidades();pintaCaixa();pintaLente();pintaBanco();$("#hc").hidden=true;$("#form").value=C().form;$("#notaF").textContent=FORMACOES[C().form].nota;$("#bUltimo").hidden=ehSim();$("#bDesf").disabled=!hist.some(deVista);pintaFase();pintaCampo();subiu=new Set;pintaPainel();leitura();
 const n=Object.keys(salvos);$("#salvos").innerHTML=`<option value="">Times salvos (${n.length})</option>`+n.map(k=>`<option>${esc(k)}</option>`).join("");$("#salvos").hidden=!n.length}
const rotas={"#campo-livre":"livre","#simulador":"sim","#especulacoes":"esp","#elenco":"el"};
function rota(){clearTimeout(faseT);vista=rotas[location.hash]||"livre";sel=null;$$("nav a").forEach(a=>rotas[a.hash]===vista?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
 $("#vJogo").hidden=!["livre","sim"].includes(vista);$("#vEsp").hidden=vista!=="esp";$("#vEl").hidden=vista!=="el";scrollTo(0,0);
 refaz()}
function refaz(){paraEntra();$$(".qOc").forEach(x=>x.textContent=ocultos.length);if($("#dOc").open)pintaOc();$("#hc").hidden=true;salva();if(vista==="esp")pintaEsp();else if(vista==="el"){pintaDisp();pintaTab()}else pinta()}
function pintaOc(){const op=Object.keys(ENCAIXE),l=todos().filter(p=>!p.alvo||oculto(p.id)).sort((a,b)=>oculto(b.id)-oculto(a.id)||op.indexOf(a.pos)-op.indexOf(b.pos)||nivel(b)-nivel(a)),pouco=ELENCO.filter(p=>p.min<300&&!deFora(p)),sai=ELENCO.filter(p=>p.sit==="sai");
 $("#dOc").innerHTML=`<div class="dh"><div><h2>Quem aparece no app</h2><p class="mut">Ocultar só limpa a tela. O jogador segue no elenco e nas contas do simulador.</p></div><button class="mini" data-fecha>Fechar</button></div><div class="fb"><div class="row"><button class="btn" data-lote="pouco">Ocultar quem jogou menos de 300 min (${pouco.length})</button><button class="btn" data-lote="sai">Ocultar quem está de saída (${sai.length})</button>${ocultos.length?'<button class="btn p" data-lote="todos">Mostrar todos</button>':""}</div><div class="ocs">${l.map(p=>`<button data-${oculto(p.id)?"mo":"oc"}="${esc(p.id)}" aria-pressed="${!oculto(p.id)}">${foto(p)}<span><strong>${esc(p.nome)}</strong><small>${p.pos}, ${p.alvo?"contratação":num(p.min,0)+" min em 2026"}</small></span>${oculto(p.id)?IC.naoOlho:IC.olho}</button>`).join("")}</div></div>`}
addEventListener("hashchange",rota);
const tiraDoXi=id=>{C().xi=C().xi.map(i=>igual(i,id)?null:i);C().banco=C().banco.filter(i=>!igual(i,id))};
const valInput=v=>Math.max(0,+v||0);
document.addEventListener("click",e=>{if(engole){e.preventDefault();return}
 const b=e.target.closest("button");if(!b)return;const D=b.dataset;
 if(D.toca){tocaLiga=D.toca==="1";paraEntra();pintaFase();pintaCampo()}
 else if(D.auto)defineDono(D.auto,null);
 else if(D.entra&&liga&&entra!=null)defineDono(entra,+D.s);
 else if(D.entra&&tocaLiga)chama(D.entra,true);
 else if(D.entra)substitui(D.entra,+D.s);
 else if("verres"in D){alternaRes();if(D.verres&&verRes)$("#campo").scrollIntoView({block:"center",behavior:calmo()?"auto":"smooth"})}
 else if("para"in D)paraEntra();
 else if(D.chama){$("#ficha").close();chama(D.chama)}
 else if(entra!=null&&b.matches("#campo .slot"))liga?defineDono(entra,+D.s):substitui(entra,+D.s);
 else if(D.b){if(sel!=null)poe(D.b,sel);else ficha(D.b)}
 else if(D.estilo){estilo=D.estilo;grava("estilo",estilo);pintaLente();pintaCampo()}
 else if(D.lente){lente=D.lente;foco=null;grava("lente",lente);pintaLente();pintaCampo();pintaPainel();pintaBanco()}
 else if("verent"in D){$("#plus").replaceChildren();lente="entrosa";foco=null;grava("lente",lente);pintaLente();pintaCampo();pintaPainel();pintaBanco();$("#lente").scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})}
 else if(D.fase)mudaFase(D.fase);
 else if(D.desenho){clearTimeout(faseT);marca();anda(()=>C()[fase]=D.desenho);salva();$("#bDesf").disabled=false}
 else if(D.troca)poe(D.troca,+D.pos);
 else if(D.foco){foco=foco===D.foco?null:D.foco;pintaLente();pintaCampo();pintaBanco()}
 else if(D.res){noBanco(D.res)?doBanco(D.res):proBanco(D.res)}
 else if(D.pb){$("#ficha").close();proBanco(D.pb)}else if(D.tb){$("#ficha").close();doBanco(D.tb)}
 else if(D.oc){$("#ficha").close();ocultar([J(D.oc).id])}
 else if(D.mo){$("#ficha").close();mostrar([D.mo])}
 else if(D.lote){D.lote==="todos"?mostrar([...ocultos]):ocultar(ELENCO.filter(p=>D.lote==="sai"?p.sit==="sai":p.min<300&&!deFora(p)).map(p=>p.id))}
 else if("fecha"in D)$("#dOc").close();
 else if("tipo"in D){tipoEsp=D.tipo;pintaEsp()}
 else if(b.classList.contains("slot")){sel=sel===+D.s?null:+D.s;busca="";pintaCampo();pintaPainel();if(sel!=null&&innerWidth<=1020)$("#painel").scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})}
 else if(D.pick){if(sel!=null)poe(D.pick,sel);else ficha(D.pick)}
 else if(D.ficha)ficha(D.ficha);
 else if("x"in D)$("#ficha").close();
 else if(D.fonte){fonte=D.fonte;pintaPainel()}
 else if(D.modo){modoSim=D.modo;sel=null;pinta()}
 else if(D.ord){ord=ord[0]===D.ord?[D.ord,-ord[1]]:[D.ord,["nome","pos"].includes(D.ord)?1:-1];pintaTab()}
 else if(D.desf){marca();delete C().compras[D.desf];tiraDoXi(D.desf);pinta()}
 else if(D.desv){if(C().vendas[D.desv]>saldo()+1e-9)return aviso("Esse dinheiro já foi gasto.");marca();delete C().vendas[D.desv];pinta()}
 else if(D.compra){const p=J(D.compra),v=$("#pNeg").value;marca();if(v!==""&&!(p.id in C().vendas))C().precos[p.id]=valInput(v);if(comprar(p)){$("#ficha").close();pinta();aviso(p.nome+" contratado.")}else hist.pop()}
 else if(D.vende){const p=J(D.vende),v=$("#pNeg").value;marca();if(p.id in C().compras)delete C().compras[p.id];else{C().vendas[p.id]=valInput(v);aviso(`${p.nome} vendido por ${eurS(valInput(v))}.`)}tiraDoXi(p.id);$("#ficha").close();pinta()}
 else if(D.preco){marca();const v=$("#pNeg").value;if(v!=="")C().precos[D.preco]=valInput(v);$("#ficha").close();pinta()}
 else if(D.testa){const p=J(D.testa),c=S.livre,ss=FORMACOES[c.form].s,nx=i=>c.xi[i]==null?0:nivel(J(c.xi[i]));vista="livre";if(!c.xi.some(x=>igual(x,p.id))){const i=[...ss.keys()].sort((a,b)=>custo(p,ss[a][0])-custo(p,ss[b][0])||nx(a)-nx(b))[0];marca();c.xi[i]=p.id;if(c.banco)c.banco=c.banco.filter(x=>!igual(x,p.id));salva()}location.hash="#campo-livre";aviso(p.nome+" entrou no time.")}
 else if(D.apaga){novos=novos.filter(p=>p.id!==D.apaga);grava("novos",novos);for(const k of["livre","sim","zero"]){S[k].xi=S[k].xi.map(i=>i===D.apaga?null:i);if(S[k].banco)S[k].banco=S[k].banco.filter(i=>i!==D.apaga);if(S[k].compras)delete S[k].compras[D.apaga]}hist=[];for(const s of Object.values(salvos)){s.c.xi=s.c.xi.map(i=>i===D.apaga?null:i);if(s.c.banco)s.c.banco=s.c.banco.filter(i=>i!==D.apaga);if(s.c.compras)delete s.c.compras[D.apaga]}grava("salvos",salvos);salva();pintaEsp()}
 else switch(b.id){
  case"bTira":marca();C().xi[sel]=null;sel=null;pinta();break;
  case"bFecha":sel=null;pintaCampo();pintaPainel();break;
  case"bMelhor":melhor();break;
  case"bAnima":clearTimeout(faseT);$("#campo").scrollIntoView({block:"nearest",behavior:calmo()?"auto":"smooth"});mudaFase("def",false);faseT=setTimeout(()=>mudaFase("of",false),1900);break;
  case"bRes":abreBanco=true;pintaBanco();$("#banco").scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});break;
  case"bAbre":abreBanco=!abreBanco;pintaBanco();break;
  case"bSug":marca();C().dono={};C().banco=sugere();pinta();break;
  case"bOc":case"bOc2":case"bOc3":pintaOc();$("#dOc").showModal();break;
  case"bUltimo":marca();S.livre=copia(padrao.livre);S.livre.xi=S.livre.xi.map(i=>oculto(i)?null:i);sel=null;pinta();break;
  case"bLimpa":marca();C().xi=Array(11).fill(null);C().banco=[];sel=null;pinta();break;
  case"bDesf":{const i=hist.findLastIndex(deVista);if(i>=0){const[,m,c]=hist.splice(i,1)[0];if(vista==="sim")modoSim=m;S[vista==="livre"?"livre":m]=c;sel=null;pinta()}break}
  case"bEspn":marca();C().orc=20;pinta();break;
  case"bSort":marca();C().orc=ehZero()?30+Math.floor(Math.random()*15)*5:5+Math.floor(Math.random()*12)*5;pinta();aviso("Seu orçamento: "+eurS(C().orc));break;
  case"bSalva":{const n=`${ehSim()?"Simulação":"Time"} ${C().form}, ${new Date().toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"})}`;salvos[n]={v:vista,m:modoSim,c:copia(C())};grava("salvos",salvos);pinta();aviso("Time salvo neste aparelho. Para abrir de novo, toque em Mais.");const b=document.getElementById("bSalva");b.classList.add("ok");clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove("ok"),1600);break}
  case"bCopia":{const t=`Vasco ${C().form}\n`+slots().map((s,i)=>`${s[0]}: ${C().xi[i]!=null?J(C().xi[i]).nome:"-"}`).join("\n")+`\nCom a bola: ${(FASES.of[C().of]||FASES.of[PADRAO.of]).nome}. Sem a bola: ${(FASES.def[C().def]||FASES.def[PADRAO.def]).nome}`+`\nReservas: ${C().banco.map(i=>J(i).nome).join(", ")||"-"}`+(ehSim()?`\nSaldo: ${eurS(saldo())}`:"");Promise.resolve().then(()=>navigator.clipboard.writeText(t)).then(()=>aviso("Escalação copiada."),()=>aviso("O navegador não permitiu copiar."));break}
  case"bImp":{const ls=$("#csv").value.trim().split(/\r?\n/).map(l=>l.split(/[;\t]/).map(x=>x.trim())),nao=[];let n=0;if(ls.length<2||ls[0].length<2)return aviso("A tabela precisa de cabeçalho e ao menos uma linha.");for(const l of ls.slice(1)){const p=todos().find(p=>norm(p.nome)===norm(l[0]));if(!p){nao.push(l[0]);continue}n++;const k=norm(p.nome);extras[k]=extras[k]||{};ls[0].slice(1).forEach((h,i)=>{if(h&&l[i+1])extras[k][h]=l[i+1]})}grava("extras",extras);aviso(`${n} ${n===1?"jogador atualizado":"jogadores atualizados"}.${nao.length?" Não encontrei: "+nao.join(", "):""}`);break}
  case"bImpX":extras={};grava("extras",extras);aviso("Dados importados apagados.");break}
});
document.addEventListener("input",e=>{if(e.target.id==="busca"){const c=e.target.selectionStart;busca=e.target.value;pintaPainel();$("#busca").setSelectionRange(c,c)}});
document.addEventListener("change",e=>{const t=e.target;if(t.dataset.dono)defineDono(t.dataset.dono,t.value===""?null:+t.value);else if(t.id==="form")trocaForm(t.value);else if(t.id==="orc"){marca();C().orc=valInput(t.value);pinta()}else if(t.id==="cmp")ficha(fid,t.value);else if(t.id==="salvos"&&t.value){const s=salvos[t.value],k=s.v==="livre"?"livre":s.m;if(s.v===vista)hist.push([vista,s.v==="sim"?s.m:modoSim,copia(S[k])]);if(s.v==="sim")modoSim=s.m;S[k]=copia(s.c);sel=null;salva();if(s.v!==vista)location.hash=s.v==="sim"?"#simulador":"#campo-livre";else pinta()}});
$("#fNovo").addEventListener("submit",e=>{e.preventDefault();const v=i=>$(i).value.trim(),f=v("#nFoto");novos.push({id:"n"+Date.now(),nome:v("#nNome"),pos:v("#nPos"),clube:v("#nClube")||"Outro clube",idadeFixa:+v("#nIdade"),nasc:null,alt:null,pe:null,contrato:"",valor:+v("#nValor"),preco:v("#nPreco")===""?+v("#nValor"):+v("#nPreco"),pais:v("#nPais")||"Brasil",foto:/^https?:/.test(f)?f:"",etapa:0,nota:"",negocio:v("#nNeg"),liga:v("#nLiga"),estilo:v("#nEst"),alvo:true});grava("novos",novos);e.target.reset();pintaEsp();aviso("Jogador adicionado.")});
for(const d of["#ficha","#dOc"])$(d).addEventListener("click",e=>{if(e.target===$(d))e.target.close()});
document.addEventListener("click",e=>{const m=$("#mais");if(m.open&&(!m.contains(e.target)||e.target.closest("button")))m.open=false});
// cartão de dados ao passar o mouse ou focar com o teclado
function mostraHC(t){const x=$("#hc"),p=t&&J(t.dataset.h);if(!p||dr){x.hidden=true;return}const q=t.getBoundingClientRect();
 x.innerHTML=`<div class="ht">${foto(p)}<div><h3>${esc(p.nome)}</h3><p>${band(p)} ${NOMEPOS[p.pos]}, ${idade(p)} anos</p><p class="mut">${esc(p.alvo?p.clube+", ":"")}${eur(p.valor)}</p></div><b class="hn">${nivel(p)}<small>nível</small></b></div>${selos(p)}${blocoEnt(p)}${dados(p,["livre","sim"].includes(vista)?5:6)}`;x.hidden=false;
 const w=x.offsetWidth,h=x.offsetHeight,e=q.right+12+w<innerWidth?q.right+12:q.left-12-w>0?q.left-12-w:Math.max(8,innerWidth-w-8);x.style.left=e+"px";x.style.top=Math.max(8,Math.min(innerHeight-h-8,q.top+q.height/2-h/2))+"px"}
let hcT,hcAlvo;document.addEventListener("pointerover",e=>{if(e.pointerType!=="mouse")return;const t=e.target.closest?.("[data-h]");if(t&&t===hcAlvo&&!$("#hc").hidden)return;clearTimeout(hcT);hcAlvo=t;if(!t)$("#hc").hidden=true;else hcT=setTimeout(()=>t.isConnected&&mostraHC(t),90)});
document.addEventListener("focusin",e=>{if(e.target.matches(":focus-visible")){const t=e.target.closest("[data-h]");if(t)mostraHC(t)}});
document.addEventListener("focusout",()=>$("#hc").hidden=true);
addEventListener("scroll",()=>{clearTimeout(hcT);$("#hc").hidden=true},{passive:true,capture:true});
addEventListener("keydown",e=>{if(e.key==="Escape"){$("#hc").hidden=true;paraEntra()}});
$("#salvos").addEventListener("change",()=>$("#mais").open=false);
$("#nEst").innerHTML='<option value="">Não sei</option>'+Object.entries(ESTILOS).map(([k,n])=>`<option value="${k}">${n[0]}</option>`).join("");
// linhas de entrosamento do jogador sob o mouse ou com foco
const mostraElos=t=>{const id=t?.closest?.("#campo [data-h]")?.dataset.h,s=sel!=null&&C().xi[sel]!=null?String(C().xi[sel]):null,par=new Set;$$(".elos line").forEach(l=>{const{a,b}=l.dataset,m=id&&(a===id||b===id);if(m)par.add(a===id?b:a);l.classList.toggle("ver",!!m||(!id&&s!=null&&(a===s||b===s)))});$$("#campo .slot[data-h]").forEach(x=>x.classList.toggle("par",par.has(x.dataset.h)))};
document.addEventListener("pointerover",e=>{if(e.pointerType==="mouse"&&!dr&&["livre","sim"].includes(vista))mostraElos(e.target);if(e.target.closest?.("#plus"))clearTimeout(plusT)});
document.addEventListener("pointerout",e=>{if(e.target.closest?.("#plus")&&!e.relatedTarget?.closest?.("#plus"))somePlus(2500)});
document.addEventListener("focusin",e=>{if(e.target.matches(":focus-visible"))mostraElos(e.target)});
$("#nNeg").innerHTML=Object.entries(TIPOS).map(([k,n])=>`<option value="${k}">${n}</option>`).join("");
$("#nLiga").innerHTML=Object.entries(LIGAS).map(([k,n])=>`<option value="${k}">${n[0][0].toUpperCase()+n[0].slice(1)}</option>`).join("");
$("#form").innerHTML=Object.keys(FORMACOES).map(f=>`<option>${f}</option>`).join("");
$("#nPos").innerHTML=["GOL","ZAG","LD","LE","VOL","MC","MEI","PD","PE","SA","CA"].map(p=>`<option value="${p}">${NOMEPOS[p]}</option>`).join("");
// ---- baixar (desenho e formatos em exporta.js)
const FMT={jpeg:["Imagem","JPEG"],pdf:["Páginas","PDF"],gif:["Animação","GIF"],mp4:["Vídeo","MP4"]},anim=()=>["gif","mp4"].includes(bx.f);
let bx={f:"jpeg",base:true,def:true,of:true,dd:null,dof:null,res:false,estilo:"carta",q:"alta"},bxA=null,bxN=0,bxI=0,bxOcup=false,bxV=0;
// posições e linhas de uma fase, sem mexer na tela
function cena(k,d){const c=C(),f0=fase,d0=c[k];fase=k;if(k!=="base")c[k]=d;try{const ss=slots(),pos=ss.map((_,i)=>posDe(i));
 return{k,d,pos,nome:k==="base"?"Posição inicial":`${k==="of"?"Com a bola":"Sem a bola"}: ${FASES[k][d].nome.toLowerCase()}`,
  lados:k==="of"?corredores()?.n:null,corre:k==="of"?ss.flatMap((s,i)=>Math.hypot(pos[i][0]-s[1],pos[i][1]-s[2])<9?[]:[[[s[1],s[2]],pos[i]]]):[],
  blocos:k==="def"?postos(FASES.def[d],c.form,c.xi).linhas.map(l=>l.map(posDe).sort((a,b)=>a[0]-b[0])).filter(l=>l.length>1):[]}}finally{fase=f0;if(k!=="base"){if(d0===undefined)delete c[k];else c[k]=d0}}}
function cenasBx(){const l=[];if(bx.base)l.push(cena("base"));for(const[k,v]of[["def",bx.dd],["of",bx.dof]])if(bx[k])for(const d of v==="todos"?Object.keys(FASES[k]):[v])l.push(cena(k,d));return l}
const modeloBx=()=>({form:C().form,res:C().banco.map(i=>curto(J(i))),jog:slots().map(([f],i)=>{const id=C().xi[i];if(id==null)return{f,vazio:true};const p=J(id),b=bonus(p).n;return{nome:curto(p),ini:ini(p),foto:p.foto,fl:FL[p.pais],sig:sigla(p),n:efet(p,f)+b,bn:b,f,e:enc(p,f),alvo:p.alvo,tj:p.alvo?CURTO[neg(p)[0]]:"",base:base(p),bon:bx.estilo==="boneco"?PIXEL.boneco(p.alt,corJ.get(p.id),f==="GOL",0):null}})});
function pintaBx(){const ops=(k,id)=>`<select id="${id}" aria-label="Posicionamento ${k==="of"?"com":"sem"} a bola" ${bx[k]?"":"disabled"}>${Object.entries(FASES[k]).map(([x,v])=>`<option value="${x}" ${bx[k==="of"?"dof":"dd"]===x?"selected":""}>${v.nome}</option>`).join("")}<option value="todos" ${bx[k==="of"?"dof":"dd"]==="todos"?"selected":""}>Todos os posicionamentos</option></select>`,mk=(k,n)=>`<label class="mk"><input type="checkbox" data-bx="${k}" ${bx[k]?"checked":""}>${n}</label>`;
 $("#dBx").innerHTML=`<div class="dh"><h2>Baixar formação</h2><button class="mini" data-bxfecha>Fechar</button></div><div class="bxg"><div class="bxp"><canvas id="bxC" width="540" height="675" role="img" aria-label="Prévia do arquivo"></canvas><div class="bxn" id="bxNav"></div></div><div class="bxo"><div class="cg"><span class="lb">Formato</span><div class="fm" role="group" aria-label="Formato">${Object.entries(FMT).map(([k,[a,b]])=>`<button data-bxf="${k}" aria-pressed="${bx.f===k}"><b>${b}</b>${a}</button>`).join("")}</div></div><div class="bxl"><div class="cg"><span class="lb">Jogadores como</span><div class="seg" role="group" aria-label="Jogadores como">${[["carta","Carta"],["boneco","Boneco"]].map(([k,n])=>`<button data-bxe="${k}" aria-pressed="${bx.estilo===k}">${n}</button>`).join("")}</div></div><div class="cg"><span class="lb">Qualidade</span><div class="seg" role="group" aria-label="Qualidade">${[["alta","Alta"],["max","Máxima"]].map(([k,n])=>`<button data-bxq="${k}" aria-pressed="${bx.q===k}">${n}</button>`).join("")}</div></div></div>
 <fieldset><legend class="lb">O que entra</legend>${mk("base","Posição inicial")}<div class="mk2">${mk("def","Sem a bola")}${ops("def","bxDef")}</div><div class="mk2">${mk("of","Com a bola")}${ops("of","bxOf")}</div>${mk("res","Nomes dos reservas no rodapé")}</fieldset>
 <p id="bxT"></p><button class="btn p" id="bxVai">Baixar ${FMT[bx.f][1]}</button><div class="trilho" id="bxP" hidden><i></i></div></div></div>`;refazBx()}
async function refazBx(){const n=++bxN,cs=cenasBx();bxA=null;bxI=Math.min(bxI,Math.max(0,cs.length-1));const falta=!cs.length?"Marque ao menos uma fase.":anim()&&cs.length<2?"Marque ao menos duas fases para ter movimento.":"";
 $("#bxVai").disabled=true;$("#bxT").textContent=falta||"Montando a prévia…";$("#bxNav").innerHTML="";if(!cs.length){$("#bxC").getContext("2d").clearRect(0,0,540,675);return}
 if(bx.estilo==="boneco"){const ps=C().xi.filter(i=>i!=null).map(J),k=await Promise.all(ps.map(p=>PIXEL.cores(p.foto)));ps.forEach((p,i)=>corJ.set(p.id,k[i]))}
 const A=await EXPORTA.prepara(modeloBx(),cs,bx.res,bx.q==="max"?3:2),m4=bx.f!=="mp4"||await EXPORTA.temMP4(bx.q);if(n!==bxN||!$("#dBx").open)return;bxA=A;
 const tam=bx.f==="gif"?(bx.q==="max"?"1080 × 1350":"720 × 900"):bx.f==="mp4"?(m4?.w?`${m4.w} × ${m4.h}${bx.q==="max"&&m4.w<2160?" (o máximo que este navegador grava)":""}`:""):bx.q==="max"?"3240 × 4050":"2160 × 2700";
 const s=Math.round(EXPORTA.dura(EXPORTA.roteiro(cs.length,bx.f==="gif")));$("#bxVai").disabled=!!falta||!m4;
 $("#bxT").textContent=falta||(!m4?"Este navegador não gera MP4. Use o GIF, ou abra o app no Chrome ou no Edge.":(bx.f==="jpeg"?cs.length===1?"1 imagem.":`${cs.length} imagens. O navegador pode pedir permissão para baixar vários arquivos.`:bx.f==="pdf"?`${cs.length} ${cs.length===1?"página":"páginas"} em A4, uma fase por página.`:bx.f==="gif"?`Animação de ${s} segundos, que se repete sozinha.`:`Vídeo de ${s} segundos, sem som, no formato vertical 4:5.`)+` ${tam} pixels.`);
 const nav=()=>{$("#bxNav").innerHTML=anim()||cs.length<2?"":`<button class="mini" data-bxi="-1" aria-label="Anterior">‹</button><span>${bxI+1} de ${cs.length}</span><button class="mini" data-bxi="1" aria-label="Próxima">›</button>`};nav();A.nav=nav;tocaBx()}
function tocaBx(){cancelAnimationFrame(bxV);const A=bxA,g=$("#bxC")?.getContext("2d");if(!A||!g)return;const para=()=>EXPORTA.quadro(g,A,{i:bxI,j:bxI,t:0,a:1});if(!anim()||A.cenas.length<2||calmo())return para();
 const s=EXPORTA.roteiro(A.cenas.length,bx.f==="gif"),d=EXPORTA.dura(s),t0=performance.now(),vai=()=>{if(A!==bxA||!$("#dBx").open)return;if(!bxOcup)EXPORTA.quadro(g,A,EXPORTA.noTempo(s,(performance.now()-t0)/1000%d));bxV=requestAnimationFrame(vai)};vai()}
const salvaArq=(b,nome)=>{const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=nome;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
async function geraBx(){const A=bxA;if(!A||bxOcup)return;bxOcup=true;const n="vasco-"+A.m.form,f=bx.f,b=$("#bxVai"),ba=$("#bxP"),pr=x=>{const i=$("#bxP i");if(i)i.style.width=Math.round(x*100)+"%"};b.disabled=true;b.textContent="Gerando…";ba.hidden=false;pr(0);$$("#dBx .bxo :is(input,select,.fm button)").forEach(x=>x.disabled=true);
 try{if(f==="jpeg")for(let i=0;i<A.cenas.length;i++){const c=A.cenas[i];salvaArq(await EXPORTA.jpeg(A,i),`${n}-${c.k==="base"?"posicao-inicial":(c.k==="of"?"com-a-bola-":"sem-a-bola-")+c.d}.jpg`);pr((i+1)/A.cenas.length);await new Promise(r=>setTimeout(r,350))}
  else salvaArq(await EXPORTA[f](A,pr,bx.q),`${n}${f==="pdf"?"":"-animado"}.${f}`);aviso(f==="jpeg"&&A.cenas.length>1?"Imagens prontas.":`${FMT[f][1]} pronto.`)}
 catch(e){console.error(e);aviso(`Não deu para gerar o ${FMT[f][1]}. Tente de novo ou escolha outro formato.`)}
 bxOcup=false;if($("#dBx").open)pintaBx()}
function abreBx(){if(!C().xi.some(i=>i!=null))return aviso("Escale ao menos um jogador antes de baixar.");bx.estilo=estilo;bx.dd=C().def in FASES.def?C().def:PADRAO.def;bx.dof=C().of in FASES.of?C().of:PADRAO.of;bxI=0;$("#dBx").showModal();pintaBx()}
$("#dBx").addEventListener("click",e=>{const D=e.target.closest("button")?.dataset;if(e.target===$("#dBx")||D&&"bxfecha"in D)$("#dBx").close();else if(D?.bxf){bx.f=D.bxf;pintaBx();$(`[data-bxf=${bx.f}]`).focus()}else if(D?.bxe||D?.bxq){if(D.bxe)bx.estilo=D.bxe;else bx.q=D.bxq;pintaBx();$(D.bxe?`[data-bxe=${bx.estilo}]`:`[data-bxq=${bx.q}]`).focus()}else if(D?.bxi&&bxA){bxI=(bxI+ +D.bxi+bxA.cenas.length)%bxA.cenas.length;bxA.nav();tocaBx();$(`[data-bxi="${D.bxi}"]`)?.focus()}else if(e.target.id==="bxVai")geraBx()});
$("#dBx").addEventListener("change",e=>{const t=e.target;if(t.dataset.bx){bx[t.dataset.bx]=t.checked;const s=t.dataset.bx==="of"?$("#bxOf"):t.dataset.bx==="def"?$("#bxDef"):null;if(s)s.disabled=!t.checked}else if(t.id==="bxOf")bx.dof=t.value;else if(t.id==="bxDef")bx.dd=t.value;refazBx()});
$("#bBx").addEventListener("click",abreBx);
$("#versoV").innerHTML=PIXEL.verso();
let lw=innerWidth;addEventListener("resize",()=>{if(innerWidth===lw)return;lw=innerWidth;if(vista==="el")pintaDisp();else if(vista!=="esp")pintaCampo()});
rota();
}
