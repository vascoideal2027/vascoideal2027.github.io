// BASE DE DADOS — edite aqui para atualizar o app.
// Elenco, valores, contratos, fotos e números da temporada: Transfermarkt, consulta em 12/12/2026.
const META = { data: "12/12/2026", cambio: 6.25, minutosTemporada: 69 * 90, limiteEstrangeiros: 8 };
const FT = "https://img.a.transfermarkt.technology/portrait/medium/";
// id, nome, posição, número, nascimento, altura, pé, contrato, valor (€ mi), país, foto, jogos, gols, assist., minutos, situação p/ 2027
// situação: "" = fica | "sai" = saída confirmada/encaminhada | "comprar" = precisa de compra ou renovação para ficar
// Fora do app a pedido: não aparecem em nenhuma tela nem nos times salvos.
// Cuesta, Pablo, Jair, Tchê Tchê, Guilherme Estrella, Nuno Moreira, João Mutano, Riquelme, Paulinho, Euder, David, Claudio Spinelli, João Victor (Mirassol), Johan Rojas, Daniel Fuzato, Yuri Alberto, Luciano, Alexsandro, Richarlison, João Paulo, Gustavo Mantuan, Claudinho
const REMOVIDOS=new Set([474589,1083887,239294,364261,1083969,461937,1355262,643119,1082692,1159259,373189,504882,"jvmirassol",974652,438682,489893,223560,648020,378710,275412,814269,403315]);
const ELENCO = [
[288415,"Léo Jardim","GOL",1,"1995-03-20",1.88,"direito","12/2030",6,"Brasil","288415-1744073496.jpg",66,0,0,5940,""],
[438682,"Daniel Fuzato","GOL",13,"1997-07-04",1.90,"direito","12/2026",.75,"Brasil","438682-1696862993.jpg",3,0,0,270,"sai"],
[1005582,"Phillipe Gabriel","GOL",null,"2006-02-23",1.96,"direito","12/2029",null,"Brasil","1005582-1682390327.jpg",0,0,0,0,""],
[1083887,"Pablo","GOL",37,"2003-02-11",1.88,"direito","12/2026",.05,"Brasil","1083887-1706619847.jpg",0,0,0,0,""],
[958598,"Robert Renan","ZAG",30,"2003-10-11",1.86,"esquerdo","12/2031",15,"Brasil","958598-1674623993.png",58,2,0,5110,""],
[474589,"Carlos Cuesta","ZAG",46,"1999-03-09",1.79,"direito","12/2026",8,"Colômbia","474589-1739272404.jpg",31,2,3,2651,"comprar"],
[742095,"Gabriel Pereira","ZAG",55,"2000-05-07",1.88,"direito","06/2027",5,"Brasil","742095-1736453413.jpg",9,1,0,611,""],
[809716,"Lucas Freitas","ZAG",43,"2001-01-20",1.86,"esquerdo","12/2027",3.5,"Brasil","809716-1706618899.png",17,1,0,984,""],
[989455,"Alan Saldivia","ZAG",4,"2002-04-06",1.80,"direito","12/2028",2.5,"Uruguai","989455-1755629778.jpg",36,0,2,2987,""],
[1221660,"Walace Falcão","ZAG",64,"2005-03-07",1.88,"esquerdo","12/2027",null,"Brasil","default.jpg",3,0,0,112,"sai"],
[891353,"Cuiabano","LE",66,"2003-02-16",1.79,"esquerdo","12/2026",13,"Brasil","891353-1723245970.jpg",41,1,6,3011,"comprar"],
[670201,"Lucas Piton","LE",6,"2000-10-09",1.75,"esquerdo","12/2028",6,"Brasil","670201-1737731172.jpg",44,0,1,2567,""],
[643119,"Riquelme","LE",null,"2002-08-28",1.73,"esquerdo","12/2026",.7,"Brasil","643119-1638536498.jpg",0,0,0,0,"sai"],
[1082692,"Paulinho","LE",29,"2004-06-29",1.83,"esquerdo","12/2029",.6,"Brasil","1082692-1745598463.jpg",0,0,0,0,""],
[412594,"Paulo Henrique","LD",96,"1996-07-25",1.75,"direito","12/2027",5.5,"Brasil","412594-1759761629.jpg",45,0,3,2775,""],
[430339,"Puma Rodríguez","LD",2,"1997-03-14",1.83,"direito","12/2027",3,"Uruguai","430339-1774479262.jpg",54,10,9,3620,""],
[1355262,"João Mutano","LD",60,"2005-05-29",1.70,"direito","12/2028",.5,"Brasil","1355262-1791403497.png",7,0,0,235,""],
[576026,"Santiago Sosa","VOL",5,"1999-05-03",1.82,"direito","12/2029",8,"Argentina","576026-1678216970.jpg",23,1,0,1665,""],
[1083966,"Cauan Barros","VOL",88,"2004-05-06",1.83,"direito","12/2027",7,"Brasil","1083966-1682524129.jpg",38,3,0,2617,""],
[135617,"Thiago Mendes","VOL",23,"1992-03-15",1.77,"direito","12/2027",.8,"Brasil","135617-1740675682.jpg",56,10,3,4535,""],
[862574,"Mateus Carvalho","VOL",85,"2002-03-18",1.84,"esquerdo","12/2029",.8,"Brasil","862574-1747961226.jpg",1,0,0,18,""],
[239294,"Jair","VOL",8,"1994-08-26",1.78,"direito","12/2026",.5,"Brasil","239294-1662404334.jpg",15,0,0,652,"comprar"],
[1159259,"Euder","VOL",70,"2005-03-18",null,"esquerdo","03/2027",null,"Brasil","default.jpg",0,0,0,0,""],
[1221773,"Ramon Rique","MC",83,"2007-10-02",1.80,"direito","12/2029",5,"Brasil","1221773-1737235140.jpg",27,1,2,978,""],
[364261,"Tchê Tchê","MC",3,"1992-08-30",1.75,"ambidestro","12/2026",.6,"Brasil","364261-1748396160.jpg",44,2,0,2535,"sai"],
[991134,"Alan Lescano","MEI",22,"2001-11-11",1.82,"esquerdo","12/2029",7.5,"Argentina","991134-1720122877.png",17,5,1,1331,""],
[974652,"Johan Rojas","MEI",10,"2002-09-20",1.79,"direito","12/2026",3.8,"Colômbia","974652-1714498568.JPG",33,2,5,1807,"sai"],
[1083969,"Guilherme Estrella","MEI",14,"2005-01-06",1.76,"direito","12/2028",1,"Brasil","1083969-1705781572.jpg",1,0,0,18,""],
[957461,"Andrés Gómez","PE",11,"2002-09-12",1.70,"direito","01/2031",15,"Colômbia","957461-1780328928.jpg",55,8,8,4314,""],
[373189,"David","PE",7,"1995-10-17",1.79,"direito","12/2027",1.2,"Brasil","373189-1597912752.jpg",46,6,3,1890,""],
[461937,"Nuno Moreira","PD",17,"1999-06-16",1.75,"direito","12/2027",7,"Portugal","461937-1759764297.jpg",46,2,3,2226,""],
[663319,"Marino Hinestroza","PD",18,"2002-07-08",1.70,"direito","12/2029",4,"Colômbia","663319-1709481915.jpg",39,2,1,1326,""],
[868891,"Adson","PD",28,"2000-10-06",1.71,"esquerdo","12/2027",2.5,"Brasil","868891-1704213480.jpg",39,5,4,1779,""],
[696693,"Loide Augusto","PD",45,"2000-02-26",1.83,"direito","12/2027",1,"Angola","696693-1759320995.jpg",3,0,2,81,""],
[491705,"Facundo Colidio","SA",9,"2000-01-04",1.83,"direito","12/2029",7,"Argentina","491705-1693315193.png",19,5,5,1319,""],
[598629,"Bruno Duarte","CA",19,"1996-03-24",1.82,"direito","12/2028",4,"Brasil","598629-1725631470.JPG",19,6,2,1251,""],
[412366,"Brenner","CA",20,"2000-01-16",1.75,"direito","12/2029",3.5,"Brasil","412366-1757575183.jpg",42,5,2,1776,""],
[504882,"Claudio Spinelli","CA",77,"1997-01-21",1.80,"direito","12/2028",2.5,"Argentina","504882-1739212518.jpg",37,7,1,1699,""],
[1364577,"Andrey Fernandes","CA",74,"2008-02-05",1.76,"ambidestro","12/2030",10,"Brasil","1364577-1776910315.png",2,0,0,47,""],
[525287,"Carlos Vinícius","CA",null,"1995-03-25",1.90,"esquerdo","12/2028",5,"Brasil","525287-1662070180.jpg",0,0,0,0,""]
].map(([id,nome,pos,num,nasc,alt,pe,contrato,valor,pais,foto,jogos,gols,assist,min,sit])=>({id,nome,pos,num,nasc,alt,pe,contrato,valor,pais,foto:FT+foto,jogos,gols,assist,min,sit,clube:"Vasco"})).filter(p=>!REMOVIDOS.has(p.id));

// Preço e motivo de quem já está no clube mas precisa de compra/renovação para 2027
const PERMANENCIA = {
1364577:{nota:"Cria da base. O valor de € 10 mi é o da proposta do Atlético de Madrid que o Vasco não aceitou, segundo o ge; ainda não há avaliação do Transfermarkt. Multa de € 60 mi. Os números da temporada mostram só o time principal.",url:"https://br.bolavip.com/vasco/andrey-fernandes-brilha-no-sub-20-marca-46-gols-e-anima-o-vasco"},
1005582:{nota:"Cria da base, titular do sub-20 campeão brasileiro. Com a saída de Daniel Fuzato, é nome forte para ser o reserva de Léo Jardim. Ainda sem valor de mercado publicado, por isso o nível aparece baixo.",url:"https://vascaino.net/noticias-do-vasco/vasco-define-saida-de-goleiro-e-abre-espaco-para-jovens-da-base/"},
525287:{nota:"Reforço para 2027: pré-contrato de dois anos, renovável até 2029, sem custo de transferência. Os números da temporada são pelo Grêmio.",url:"https://www.terra.com.br/esportes/futebol/vasco-acerta-com-carlos-vinicius-artilheiro-do-gremio-para-temporada-de-2027,448e40e489e5c1c2ab499fcc4954242e8cshfj6w.html"},
 891353:{preco:10,nota:"Emprestado pelo Nottingham Forest. Opção de compra de € 10 mi; o Vasco tenta pagar menos e parte em bônus.",url:"https://br.bolavip.com/mercado-da-bola/vasco-tem-lista-de-reforcos-para-2027-e-define-prioridades"},
 474589:{preco:8,nota:"Cedido pelo Galatasaray e cotado para sair. Sem preço publicado: usamos o valor de mercado.",url:"https://br.bolavip.com/mercado-da-bola/vasco-tem-lista-de-reforcos-para-2027-e-define-prioridades"},
 239294:{preco:0,nota:"Contrato termina em dezembro e a renovação está indefinida.",url:"https://www.itatiaia.com.br/esportes/futebol/futebol-nacional/futebol-carioca/vasco/mercado-da-bola-do-vasco-para-2027-veja-reforcos-saidas-e-negociacoes-do-clube/"}
};
// etapa: 1 monitorado, 2 sondagem, 3 negociando, 4 encaminhado, 5 acertado
const ETAPAS=["","Monitorado","Sondagem","Negociando","Encaminhado","Acertado"];
const U={bola:"https://br.bolavip.com/mercado-da-bola/vasco-tem-lista-de-reforcos-para-2027-e-define-prioridades",papo:"https://paponacolina.com.br/vasco-jogadores-livres-mercado-da-bola-2027/",espn:"https://www.espn.com.br/futebol/artigo/_/id/17615826/vasco-avanca-por-kaio-cesar-e-aguarda-al-hilal-por-acerto-clube-tambem-corre-por-amuzu-do-gremio",gol:"https://br.bolavip.com/mercado-da-bola/vasco-coloca-quatro-goleiros-no-radar-e-planeja-reforcar-posicao-para-2027"};
const ALVOS=[
[766258,"Kaio César","PD","Al-Hilal (no Corinthians)","2004-02-15",1.68,"esquerdo","06/2028",9,"Brasil","766258-1795734551.jpg",2,6,"Negociação paralisada: o Al-Hilal quer vender em definitivo e o Vasco não vê como fazer isso agora. Deixou de ser prioridade, mas não está encerrada. Preço é o de novembro: € 6 mi por 50% dos direitos.","Terra","21/12","https://www.terra.com.br/esportes/vasco/e-kaio-cesar-entenda-como-esta-a-negociacao-com-o-vasco,560ca01ba9c6b1185e9d749d2f1500cek4wf3q21.html"],
[975191,"Henry Mosquera","PE","RB Bragantino","2001-11-15",1.75,"direito","12/2027",5,"Colômbia","975191-1771002343.jpg",5,4.5,"Compra acertada por € 4,5 mi, parcelados. Assina por quatro temporadas, até dezembro de 2030, depois dos exames médicos. Não achamos o anúncio oficial do clube até 22/12.","NetVasco","16/12","https://www.netvasco.com.br/n/398477/vasco-acertou-a-compra-de-mosquera-por-45-milhoes-de-euros-parcelados-ao-bragantino-e-jogador-assinara-por-4-anos"],
[961046,"Matheus Gonçalves","PD","Al-Ahli","2005-08-18",1.77,"esquerdo","06/2027",8,"Brasil","961046-1724740816.jpg",2,10,"O Al-Ahli só aceita vender, por cerca de € 10 mi. O Vasco prefere empréstimo com compra obrigatória; conversa marcada para o começo de janeiro. PSV e Grêmio também querem.","Lance!","21/12","https://www.lance.com.br/vasco/vasco-prepara-nova-investida-por-matheus-goncalves-ex-flamengo.html"],
[439914,"John Yeboah","SA","Venezia","2000-06-23",1.70,"esquerdo","06/2030",5,"Equador","439914-1781508134.jpg",2,8,"Quer sair do Venezia, segundo um jornalista, mas não há proposta nova confirmada. A tentativa de setembro girou em torno de € 8 mi e o clube italiano resistiu.","Vascaino.net","23/11","https://vascaino.net/noticias-do-vasco/vasco-recebe-sinal-de-atacante-e/"],
[423604,"Francis Amuzu","PE","Grêmio","1999-08-23",1.69,"direito","12/2026",8,"Gana","423604-1704981793.jpg",3,0,"Não renova com o Grêmio e fica livre. O Vasco trabalha para contratá-lo.","ESPN","08/12",U.espn],
[1257109,"Lucas Rodrigues","VOL","Goiás","2007-10-29",1.80,"direito","12/2029",3.5,"Brasil","1257109-1768991860.jpg",3,6,"Alvo principal no meio. O Goiás recusou cerca de € 3,5 mi e quer € 6 mi.","Papo na Colina","21/11",U.papo],
[578872,"Jean Lucas","MC","Bahia","1998-06-22",1.81,"direito","12/2028",15,"Brasil","578872-1666691882.jpg",1,15,"Versões opostas: setoristas falam em oferta de € 8 mi por 70% a 80% dos direitos; o pai e empresário nega qualquer conversa. Preço é o valor de mercado.","ecbahia.com","26/11","https://www.ecbahia.com/mercado/volante-do-bahia-alvo-vasco"],
[447661,"Douglas Luiz","VOL","Juventus","1998-05-09",1.77,"direito","06/2029",18,"Brasil","447661-1696598670.jpg",1,18,"Cria do Vasco. Não achamos notícia de negociação para 2027: a última conversa é de janeiro de 2026, quando o salário estaria acertado, mas faltou a liberação da Juventus. Preço é o valor de mercado.","NetVasco","21/01/2026","https://www.netvasco.com.br/n/377364/vasco-se-acerta-com-douglas-luiz-e-busca-acordo-com-a-juventus"],
[860857,"Joaquim","ZAG","Tigres (MEX)","1998-12-28",1.87,"direito","06/2027",7,"Brasil","860857-1659145874.jpg",1,4.8,"Pedida de US$ 6 mi (cerca de R$ 30 mi). Apuração anterior dizia não haver proposta.","Terra","12/12","https://www.terra.com.br/esportes/vasco/joaquim-vasco-ja-sabe-o-valor-que-tera-que-pagar-para-contratar-o-zagueiro,daf4284a2ccb44cd64642e03acd68276pqborrd2.html"],
[593382,"Jacy","ZAG","Coritiba","1997-07-11",1.92,"direito","12/2028",3,"Brasil","593382-1688484038.jpg",2,4,"O Coritiba pede cerca de € 4 mi (R$ 25 mi). O Santos sinalizou € 2,5 mi e o Vasco monitora, sem proposta oficial noticiada.","Folha de Curitiba","21/12","https://folhadecuritiba.com.br/santos-jacy-coritiba-pedida-25-milhoes"],
[523363,"Kaio Pantaleão","ZAG","Botafogo","1995-09-18",1.86,"direito","06/2028",1.2,"Brasil","523363-1721724314.png",2,1,"O Vasco sondou, sem proposta. O Botafogo pediu à Justiça para vendê-lo por no mínimo € 1 mi. Voltou em novembro após 413 dias parado por lesão grave no joelho esquerdo.","Papo na Colina","18/12","https://paponacolina.com.br/kaio-pantaleao-no-vasco-botafogo-preco-minimo/"],
["jvmirassol","João Victor","ZAG","Mirassol","1997-09-02",1.88,"direito","12/2027",1,"Brasil","626110-1674701192.jpg",3,null,"Conversas em andamento. Sem preço publicado: informe um valor para simular.","Papo na Colina","21/11",U.papo],
[432773,"Fabrício Bruno","ZAG","Cruzeiro","1996-02-12",1.90,"direito","12/2030",9,"Brasil","432773-1744743199.jpg",2,8,"Versões opostas: um jornalista diz que o Cruzeiro aceitou € 8 mi; O Tempo diz que o clube não quer vender.","O Tempo","09/12","https://www.otempo.com.br/sports/cruzeiro/2026/12/9/fabricio-bruno-recebe-sondagem-do-vasco-mas-cruzeiro-nao-quer-abrir-mao-do-zagueiro"],
[520454,"Nino","ZAG","Zenit","1997-04-10",1.88,"direito","06/2028",9,"Brasil","520454-1784994444.png",2,15,"O Zenit pede cerca de € 15 mi e o Vasco acha caro. Em novembro, falava-se em oferta de € 8 mi.","SuperVasco","04/12","https://www.supervasco.com/noticias/o-que-o-vasco-considera-o-pedido-do-zenit-por-nino-461255.html"],
[648020,"Alexsandro","ZAG","Lille","1999-08-09",1.91,"ambidestro","06/2028",15,"Brasil","648020-1666689768.jpg",2,15,"Início de conversas. Sem preço publicado: usamos o valor de mercado.","Papo na Colina","21/11",U.papo],
[907559,"Nelson Deossa","MC","Real Betis","2000-02-06",1.85,"esquerdo","06/2030",9,"Colômbia","907559-1693600752.JPG",1,10,"Possibilidade, sem proposta. Projeção de € 10 mi.","Vascaino.net","18/11","https://vascaino.net/noticias-do-vasco/vasco-contratacao-4/"],
[614328,"Eric Ramires","MC","RB Bragantino","2000-08-10",1.72,"direito","12/2028",3.5,"Brasil","614328-1662650922.jpg",1,3.5,"Monitorado, sem avanço. Preço é o valor de mercado.","Bolavip","07/12",U.bola],
[858719,"Telasco Segovia","MC","Inter Miami","2003-04-02",1.80,"direito","12/2029",6,"Venezuela","858719-1771694956.jpg",3,6,"Vasco quer empréstimo com compra obrigatória; o Inter Miami prefere vender. Preço é o valor de mercado.","Terra","09/12","https://www.terra.com.br/esportes/vasco/quem-e-telasco-segovia-parceiro-de-messi-na-mira-do-vasco-veja,a75658e52ec31f29f0fd5f0f550c50e64khu8vzg.html"],
[748319,"Carlos Alcaraz","MEI","Everton","2002-11-30",1.76,"direito","06/2027",15,"Argentina","748319-1694617058.jpg",3,9,"Vasco tentou empréstimo e o Everton respondeu que só vende. Preço estimado em US$ 10 mi (cerca de R$ 57 mi).","Somos Fanáticos","09/12","https://somosfanaticos.fans/br/transferencias/vasco-alcaraz-everton-venda"],
[403315,"Claudinho","MEI","Al-Sadd","1997-01-28",1.70,"direito","06/2029",10,"Brasil","403315-1741070953.jpg",2,20,"Multa de € 20 mi e salário são obstáculos.","Papo na Colina","21/11",U.papo],
[378710,"Richarlison","CA","Tottenham","1997-05-10",1.84,"direito","06/2027",15,"Brasil","378710-1665608231.jpg",3,10,"Conversas retomadas em dezembro, ainda sem proposta formal ao Tottenham. Em setembro o Vasco ofereceu cerca de € 10 mi e o negócio travou na duração do contrato; o salário pedido, perto de € 1 mi por mês, passa do planejamento.","SuperVasco","16/12","https://www.supervasco.com/noticias/vasco-teria-voltado-a-negociar-com-richarlison-461958.html"],
[489893,"Yuri Alberto","CA","Corinthians","2001-03-18",1.83,"direito","06/2030",20,"Brasil","489893-1744075236.jpg",1,20,"Busca rescisão na Justiça; sem proposta do Vasco. Preço é o valor de mercado.","Bolavip","07/12",U.bola],
[223560,"Luciano","CA","São Paulo","1993-05-18",1.81,"esquerdo","12/2028",.9,"Brasil","223560-1750986922.jpg",2,.9,"Sondagem. Preço é o valor de mercado.","Papo na Colina","21/11",U.papo],
[814269,"Gustavo Mantuan","LD","Zenit","2001-06-20",1.76,"direito","06/2030",5,"Brasil","814269-1784994535.png",2,5,"Sondagem. Também joga no ataque. Preço é o valor de mercado.","Papo na Colina","21/11",U.papo],
[227671,"Tiago Volpi","GOL","RB Bragantino","1990-12-19",1.89,"direito","12/2026",.8,"Brasil","227671-1547634654.jpg",1,0,"Favorito da diretoria para o gol; contrato termina em dezembro.","Bolavip","20/11",U.gol],
[645602,"Lucas Arcanjo","GOL","Vitória","1998-08-08",1.89,"direito","12/2028",5,"Brasil","645602-1756951365.jpg",1,5,"No radar, dependia de queda do Vitória. Preço é o valor de mercado.","Bolavip","20/11",U.gol],
[275412,"João Paulo","GOL","Santos","1995-06-29",1.88,"direito","12/2027",1.5,"Brasil","275412-1771071867.png",1,1.5,"Alternativa a Volpi. Preço é o valor de mercado.","Bolavip","20/11",U.gol]
].map(([id,nome,pos,clube,n,alt,pe,contrato,valor,pais,foto,etapa,preco,nota,fonte,data,url])=>({id,nome,pos,clube,nasc:typeof n==="string"?n:null,idadeFixa:typeof n==="number"?n:null,alt,pe,contrato,valor,pais,foto:foto?FT+foto:"",etapa,preco,nota,fonte,data,url,alvo:true})).filter(p=>!REMOVIDOS.has(p.id));

// Formações: [função, x 0-100, y 0-100 (0 = nosso gol)]
const FORMACOES={
"4-2-3-1":{nota:"A base da carreira de Pedro Emanuel: dois volantes protegem e um meia cria atrás do centroavante.",s:[["GOL",50,4],["LD",87,27],["ZAG",64,20],["ZAG",36,20],["LE",13,27],["VOL",69,42],["VOL",31,42],["MEI",50,59],["PD",85,70],["PE",15,70],["CA",50,91]]},
"4-3-3":{nota:"Também usada por Pedro Emanuel no Vasco. Três no meio e pontas abertos; exige fôlego dos meias.",s:[["GOL",50,4],["LD",87,27],["ZAG",64,20],["ZAG",36,20],["LE",13,27],["VOL",50,39],["MC",71,50],["MC",29,50],["PD",85,76],["PE",15,76],["CA",50,88]]},
"4-4-2":{nota:"Duas linhas de quatro, um centroavante e um segundo atacante que se move em volta dele. Defende compacto.",s:[["GOL",50,4],["LD",87,27],["ZAG",64,20],["ZAG",36,20],["LE",13,27],["MD",86,55],["VOL",62,46],["VOL",38,46],["ME",14,55],["CA",62,88],["SA",38,79]]},
"4-1-4-1":{nota:"Um volante sozinho na frente da zaga e cinco jogadores por trás do centroavante.",s:[["GOL",50,4],["LD",87,27],["ZAG",64,20],["ZAG",36,20],["LE",13,27],["VOL",50,37],["MD",88,64],["MC",65,60],["MC",35,60],["ME",13,64],["CA",50,88]]},
"4-2-2-2":{nota:"O quadrado brasileiro: dois volantes, dois meias por dentro e largura só pelos laterais.",s:[["GOL",50,4],["LD",87,30],["ZAG",64,20],["ZAG",36,20],["LE",13,30],["VOL",63,40],["VOL",37,40],["MEI",80,63],["MEI",20,63],["CA",62,90],["SA",37,81]]},
"3-4-2-1":{nota:"Três zagueiros e alas altos. Pedro Emanuel já usou esse desenho no Al-Fayha.",s:[["GOL",50,4],["ZAG",74,20],["ZAG",50,25],["ZAG",26,20],["ALD",90,48],["VOL",63,45],["VOL",37,45],["ALE",10,48],["MEI",77,69],["MEI",23,69],["CA",50,88]]},
"3-5-2":{nota:"Meio povoado e dupla de ataque. Toda a largura depende dos alas.",s:[["GOL",50,4],["ZAG",74,20],["ZAG",50,25],["ZAG",26,20],["ALD",91,52],["VOL",50,48],["MC",71,60],["MC",29,60],["ALE",9,52],["CA",62,89],["SA",38,80]]},
"5-4-1":{nota:"Bloco baixo para segurar resultado, com saída pelos lados.",s:[["GOL",50,4],["ALD",92,33],["ZAG",71,20],["ZAG",50,25],["ZAG",29,20],["ALE",8,33],["MD",82,57],["VOL",61,50],["VOL",39,50],["ME",18,57],["CA",50,86]]}
};
// Vasco 3x0 Vitória, 02/12/2026 (bahia.ba). A distribuição no 4-2-3-1 é leitura nossa.
const ULTIMO_JOGO=[288415,430339,742095,958598,891353,576026,135617,991134,663319,412366,598629];
// função: [naturais, adaptáveis]
const ENCAIXE={GOL:[["GOL"],[]],ZAG:[["ZAG"],["VOL"]],LD:[["LD"],["LE"]],LE:[["LE"],["LD"]],ALD:[["LD"],["PD","LE"]],ALE:[["LE"],["PE","LD"]],VOL:[["VOL"],["MC","ZAG"]],MC:[["MC","VOL"],["MEI"]],MEI:[["MEI"],["MC","PE","PD","SA","CA"]],MD:[["PD"],["PE","MEI","LD"]],ME:[["PE"],["PD","MEI","LE"]],PD:[["PD"],["PE","SA","CA","MEI"]],PE:[["PE"],["PD","SA","CA","MEI"]],SA:[["SA"],["CA","PE","PD","MEI"]],CA:[["CA"],["SA","PE","PD"]]};
const NOMEPOS={GOL:"Goleiro",ZAG:"Zagueiro",LD:"Lateral direito",LE:"Lateral esquerdo",ALD:"Ala direito",ALE:"Ala esquerdo",VOL:"Volante",MC:"Meia central",MEI:"Meia ofensivo",MD:"Meia direita",ME:"Meia esquerda",PD:"Ponta direita",PE:"Ponta esquerda",SA:"Segundo atacante",CA:"Centroavante"};
