// FASES DO JOGO: onde cada um fica com a bola e sem a bola. Edite aqui.
// Cada desenho tem linhas (da defesa ao ataque). Ponto: [largura 0-100, altura 0-100, quem costuma ocupar]
// Z zagueiro, L lateral ou ala, V volante ou meia central, M meia ofensivo, P ponta ou meia aberto, A centroavante
const FASES={
of:{
tres:{nome:"Saída de três",gol:4,linhas:[[[25,29,"Z"],[50,27,"VZ"],[75,29,"Z"]],[[36,50,"V"],[64,50,"VM"]],[[8,74,"L"],[29,79,"PMA"],[71,79,"PMA"],[92,74,"L"]],[[50,91,"A"]]],
 nota:"Um volante recua entre os zagueiros, os laterais abrem o campo e os pontas jogam por dentro. É a construção que a Tática Vascaína descreveu no clássico com o Fluminense, em agosto.",url:"https://www.supervasco.com/noticias/analise-tatica-da-postura-do-vasco-contra-o-fluminense-452399.html",pede:[["V","constroi","volante que inicia a jogada"],["L","apoia","lateral que apoia"]]},
laterais:{nome:"Laterais no ataque",gol:4,linhas:[[[31,26,"Z"],[69,26,"Z"]],[[50,43,"V"],[30,54,"VM"],[70,54,"VM"]],[[7,77,"L"],[30,81,"PMA"],[70,81,"PMA"],[93,77,"L"]],[[50,91,"A"]]],
 nota:"Só os dois zagueiros e um volante ficam atrás. Enche a área, mas deixa espaço para o contra-ataque.",pede:[["L","apoia","lateral que apoia"],["V","marca","volante que segura o contra-ataque"]]},
pontas:{nome:"Pontas bem abertos",gol:4,linhas:[[[31,25,"Z"],[69,25,"Z"]],[[21,46,"L"],[50,43,"V"],[79,46,"L"]],[[32,66,"VM"],[68,66,"VM"]],[[7,82,"PA"],[50,91,"A"],[93,82,"PA"]]],
 nota:"Os pontas colam na linha lateral para o um contra um, e os laterais ficam por dentro protegendo.",pede:[["P","drible","ponta que dribla"],["P","cruza","ponta que cruza"]]},
direto:{nome:"Ataque direto",gol:4,linhas:[[[36,20,"Z"],[64,20,"Z"]],[[12,36,"L"],[35,41,"V"],[65,41,"V"],[88,36,"L"]],[[50,63,"MV"]],[[20,82,"P"],[50,91,"A"],[80,82,"P"]]],
 nota:"Bola longa para o centroavante ou nas costas da zaga, com o meia perto para a segunda bola. O time usou esse caminho contra a pressão do Bahia, em agosto.",url:"https://m.supervasco.com/noticias/pedro-emanuel-soube-como-escapar-da-pressao-alta-do-bahia-analise-tatica-452990.html",pede:[["ZV","longo","quem acerte o passe longo"],["PA","rapido","atacante veloz"],["A","pivo","pivô para segurar a bola"]]}
},
def:{
medio:{nome:"Bloco médio",gol:4,linhas:[[[13,30,"L"],[37,27,"Z"],[63,27,"Z"],[87,30,"L"]],[[11,53,"P"],[37,49,"V"],[63,49,"V"],[89,53,"P"]],[[38,74,"MA"],[62,74,"A"]]],
 nota:"Duas linhas de quatro e dois na frente fechando o meio. É o mais próximo do bloco médio, com pressão na hora certa, que a Tática Vascaína viu no time.",url:"https://www.supervasco.com/noticias/analise-tatica-da-postura-do-vasco-contra-o-fluminense-452399.html",pede:[["V","marca","volante marcador"],["Z","marca","zagueiro que antecipa"]]},
alta:{nome:"Pressão alta",gol:13,linhas:[[[13,41,"L"],[37,37,"Z"],[63,37,"Z"],[87,41,"L"]],[[34,60,"V"],[66,60,"V"]],[[14,81,"P"],[38,88,"MA"],[62,88,"A"],[86,81,"P"]]],
 nota:"Todos sobem para roubar a bola perto do gol. A defesa fica adiantada e precisa correr para trás se a pressão falhar.",pede:[["Z","marca","zagueiro que antecipa"],["L","rapido","lateral veloz para cobrir as costas"]]},
baixo:{nome:"Bloco baixo",gol:4,linhas:[[[15,21,"L"],[38,19,"Z"],[62,19,"Z"],[85,21,"L"]],[[9,42,"P"],[30,41,"V"],[50,43,"MV"],[70,41,"V"],[91,42,"P"]],[[50,69,"A"]]],
 nota:"O time espera perto da própria área e sai no contra-ataque. Fecha espaço, mas cede a bola e os cruzamentos.",pede:[["Z","aereo","zagueiro forte pelo alto"],["PA","rapido","atacante veloz para o contra-ataque"]]},
cinco:{nome:"Linha de cinco",gol:4,linhas:[[[8,25,"L"],[29,20,"Z"],[50,24,"ZV"],[71,20,"Z"],[92,25,"L"]],[[14,46,"P"],[38,43,"V"],[62,43,"VM"],[86,46,"P"]],[[50,69,"A"]]],
 nota:"Um volante vira terceiro zagueiro e os laterais fecham as pontas. Ajuda contra times que cruzam muito.",pede:[["VZ","aereo","jogador alto para ser o terceiro zagueiro"],["L","marca","lateral marcador"]]}
}};
const LETRA={GOL:"G",ZAG:"Z",LD:"L",LE:"L",ALD:"L",ALE:"L",VOL:"V",MC:"V",MEI:"M",PD:"P",PE:"P",MD:"P",ME:"P",SA:"A",CA:"A"};
// Quem do meio ocupa cada ponto: 0 recua para a zaga, 1 fica na frente dela, 2 é meia central, 3 chega ao ataque.
// O app compara com o recuo de cada jogador, tirado do mapa de calor e dos jogos por posição (mapas.js).
const FUNDO={VZ:0,ZV:0,V:1.3,VM:2.2,MV:3,MA:3,PMA:3};
