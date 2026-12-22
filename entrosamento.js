// ENTROSAMENTO: quais estilos combinam e quanto cada dupla ganha. Edite aqui.
// Os pontos são escolha deste app. A lógica de cada combinação vem das fontes em FONTES_ENT.

// Estilos: [nome, palavras nos pontos fortes (perfis.js), teste nos números]. No teste: s = números, m = média do setor, j = por jogo
const ESTILOS={
longo:["Passe longo",/passe longo/i,(s,m,j)=>s.longoP>=55&&j("longos")>=1.5||s.min==null&&s.longoP>=45],
curto:["Passe curto",/passe seguro|^passe$/i,(s,m)=>s.passeP>=m("passeP")+2],
rapido:["Velocidade",/velocidade|profundidade|ataque ao espaço/i],
cruza:["Cruzamento",/cruzamento/i,(s,m,j)=>s.cruzP>=25&&j("cruz")>=.8],
aereo:["Jogo aéreo",/aéreo|cabece/i],
drible:["Drible",/drible|um contra um|condução/i],
cria:["Criação",/criação|assist/i,(s,m,j)=>j("chances")>=m("chances",1)*1.15&&j("chances")>=1.2],
area:["Presença de área",/presença de área|entra na área|finalização$|pontaria/i],
pivo:["Pivô",/pivô/i],
marca:["Marcação",/desarme|antecipação|marcação|disputa|duelos|proteção|força física/i,(s,m,j)=>j("desarmes")+j("inter")>=(m("desarmes",1)+m("inter",1))*1.1],
constroi:["Saída de bola",/saída|constru|leitura de jogo/i,(s,m,j)=>j("quebra")>=m("quebra",1)*1.1],
chega:["Chegada à área",/chegada|box to box|vindo de trás/i],
apoia:["Apoio ao ataque",/apoio|lateral artilheiro/i,(s,m,j)=>j("chances")>=1.3]
};

// Combinações: quem dá (funções, estilos) + quem recebe (funções, estilos).
// so: vale para um jogador sozinho, sem dupla. O pé trocado só conta no meio-campo e para quem o mapa de calor mostra habituado àquele lado.
// max: quantas duplas cada jogador pode formar na mesma combinação (padrão 1). onde: "lado" = mesmo corredor, "perto" = vizinhos no campo. {a} e {b} viram os nomes.
const F_ZAG=["ZAG"],F_LAT=["LD","LE","ALD","ALE"],F_VOL=["VOL","MC"],F_PON=["PD","PE","MD","ME"];
const COMBINA=[
{id:"lanca",nome:"Lançamento nas costas",pts:2,max:2,a:[[...F_ZAG,...F_VOL,"MEI"],["longo"]],b:[[...F_PON,"SA","CA"],["rapido"]],por:"{a} acerta o passe longo e {b} tem velocidade para atacar o espaço."},
{id:"cruza",nome:"Cruzamento na cabeça",pts:2,a:[[...F_LAT,...F_PON],["cruza"]],b:[["SA","CA"],["aereo"]],por:"{a} cruza bem e {b} é forte pelo alto."},
{id:"pivo",nome:"Pivô e infiltração",pts:2,a:[["CA"],["pivo"]],b:[[...F_PON,"SA","MEI"],["rapido","chega","drible"]],por:"{a} segura a bola de costas e {b} chega de frente para o gol."},
{id:"volantes",nome:"Um marca, o outro joga",pts:2,a:[F_VOL,["marca"]],b:[F_VOL,["constroi","longo","chega"]],por:"{a} protege e {b} fica livre para armar ou chegar à frente."},
{id:"corredor",nome:"Corredor aberto",pts:2,onde:"lado",invertido:true,a:[F_PON,[]],b:[F_LAT,["apoia","rapido","cruza"]],por:"{a} corta para dentro com o pé invertido e abre o corredor para {b}."},
{id:"passe",nome:"Último passe",pts:1,a:[["MEI",...F_PON],["cria"]],b:[["SA","CA"],["area"]],por:"{a} cria chances e {b} vive dentro da área."},
{id:"zaga",nome:"Zaga completa",pts:1,onde:"perto",a:[F_ZAG,["aereo","marca"]],b:[F_ZAG,["constroi","longo"]],por:"{a} ganha as disputas e {b} inicia a jogada."},
{id:"pes",nome:"Pés certos na zaga",pts:1,onde:"perto",pes:true,a:[F_ZAG,[]],b:[F_ZAG,[]],por:"{a}, canhoto, e {b}, destro, jogam cada um do seu lado e abrem melhor o passe."},
{id:"cobre",nome:"Cobertura do lateral",pts:1,onde:"lado",a:[[...F_VOL,...F_ZAG],["marca"]],b:[F_LAT,["apoia","rapido"]],por:"{a} é forte na marcação e cobre a subida de {b}."},
{id:"toque",nome:"Toque curto",pts:1,onde:"perto",a:[["GOL",...F_ZAG,...F_VOL,"MEI"],["curto"]],b:[[...F_ZAG,...F_VOL,"MEI",...F_LAT],["curto"]],por:"{a} e {b} erram pouco no passe e jogam próximos."},
{id:"direta",nome:"Ligação direta",pts:1,a:[["GOL"],["longo"]],b:[["CA"],["aereo","pivo"]],por:"{a} lança bem com o pé e {b} disputa a primeira bola."},
{id:"trocado",nome:"Pé trocado no meio",pts:1,so:true,a:[[...F_VOL,"MEI"],[]],por:"{a} é {pe} e está habituado ao lado {ld} do meio: recebe de frente para o jogo e com o gol no pé bom."},
{id:"juntos",nome:"Já se conhecem",pts:1,onde:"perto",juntos:1200,a:[null,[]],b:[null,[]],por:"{a} e {b} jogaram pelo menos {min} minutos juntos pelo Vasco em 2026."}
];
const TETO_BONUS=5; // máximo por jogador

const FONTES_ENT=[
["Estudo com 361 temporadas: duplas rendem mais depois de jogar juntas","https://arxiv.org/abs/2003.01712"],
["FIFA: bola nas costas da defesa","https://www.fifatrainingcentre.com/en/game/game-insights/balls-in-behind-the-defence.php"],
["Pontas invertidos e laterais","https://guidetofootball.pages.dev/tactics/winger-roles/"],
["Pivô, cruzamento e bola longa","https://guidetofootball.pages.dev/tactics/striker-roles/"],
["FourFourTwo: dupla de volantes","https://www.fourfourtwo.com/us/features/football-tactics-double-pivot-midfield"]
];
