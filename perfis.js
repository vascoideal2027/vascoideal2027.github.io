// PERFIS: números por posição, pontos fortes, tipo de negócio, tendência e adaptação. Edite aqui.
// Números: FotMob, liga nacional de 2026 (ou 2026/27), consulta em 12/12/2026. Formato: [minutos, "34 campos na ordem de CAMPOS", liga]
const CAMPOS=["gols","xg","chutes","alvo","cabeca","assist","xa","passes","passeP","longos","longoP","quebra","chances","grandes","cruz","cruzP","dribles","dribP","disp","dispP","aereas","aerP","area","faltas","acoes","desarmes","inter","recup","recupT","afasta","defesas","defP","evitados","semGol"];
const STATS=Object.fromEntries(Object.entries({
288415:[3420,"-;-;-;-;-;-;-;640;73,2;159;41,3;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;105;66,9;-3,70;7"],
958598:[3119,"1;1,14;16;-;-;0;0,98;1818;87,7;95;41,7;382;17;2;-;-;10;71,4;126;53,2;58;56,9;-;-;293;51;69;156;-;157;-;-;-;5"],
474589:[1372,"0;-;-;-;-;1;-;724;94,0;20;52,6;122;-;-;-;-;-;-;50;59,5;27;73,0;-;-;93;13;16;56;-;59;-;-;-;-"],
742095:[367,"-;-;-;-;-;-;-;294;88,0;18;54,5;69;-;-;-;-;-;-;19;63,3;7;50,0;-;-;32;6;5;13;-;21;-;-;-;-"],
809716:[293,"1;-;-;-;-;-;-;177;90,8;12;52,2;31;-;-;-;-;-;-;11;47,8;4;57,1;-;-;34;5;6;10;-;22;-;-;-;-"],
989455:[1601,"0;-;-;-;-;1;-;871;86,7;41;41,8;150;7;-;-;-;8;88,9;93;56,7;41;56,9;-;-;174;31;41;65;-;80;-;-;-;-"],
891353:[2047,"1;2,44;36;10;-;4;3,31;697;78,1;26;33,3;138;37;8;24;19,7;28;43,8;183;57,0;48;71,6;61;27;196;81;40;100;-;70;-;-;-;-"],
670201:[1296,"0;1,46;13;-;-;1;2,58;540;84,1;23;46,9;101;27;3;26;25,7;7;41,2;51;48,6;18;60,0;-;-;73;23;12;45;-;34;-;-;-;-"],
412594:[1591,"0;-;-;-;-;2;2,77;548;82,3;-;-;-;24;5;15;23,1;34;50,7;120;54,5;18;52,9;-;-;119;45;21;101;-;49;-;-;-;-"],
430339:[1891,"3;4,63;50;12;16;6;3,90;674;81,1;37;46,2;120;38;7;36;27,3;12;66,7;97;63,8;53;67,1;66;-;128;26;17;90;12;79;-;-;-;-"],
1355262:[80,"0;-;0;-;-;0;0,13;19;73,1;1;33,3;7;2;-;2;33,3;2;66,7;12;66,7;3;60,0;-;1;14;6;4;5;-;4;-;-;-;0"],
576026:[1121,"1;1,16;13;3;4;0;0,77;683;86,3;48;58,5;111;5;-;1;14,3;3;60,0;66;54,5;35;64,8;18;1;135;27;32;59;2;69;-;-;-;1"],
239294:[478,"0;0,34;6;-;4;0;0,19;367;96,1;8;88,9;54;2;-;-;-;3;100,0;31;56,4;8;50,0;6;8;33;12;6;27;3;13;-;-;-;1"],
135617:[2781,"7;2,51;33;15;7;1;3,11;1681;90,5;70;68,0;386;46;5;3;33,3;23;60,5;145;55,8;25;52,1;48;66;91;31;29;204;13;24;-;-;-;4"],
1083966:[1304,"3;1,70;19;3;11;0;0,56;728;89,3;24;55,8;122;10;3;-;-;5;35,7;119;59,2;38;64,4;20;46;102;31;25;67;-;39;-;-;-;0"],
364261:[1471,"2;2,38;25;7;-;0;1,27;564;90,7;17;65,4;115;14;-;2;15,4;9;69,2;47;46,5;3;18,8;27;17;40;18;8;60;4;10;-;-;-;1"],
974652:[859,"0;1,66;35;9;-;1;2,25;463;86,5;21;65,6;89;33;1;12;27,3;20;58,8;37;40,2;4;23,5;30;3;20;10;2;37;6;8;-;-;-;0"],
991134:[1004,"5;2,16;11;5;-;0;2,83;593;88,5;34;61,8;84;24;4;13;32,5;3;21,4;40;39,2;1;12,5;28;17;39;19;13;62;4;6;-;-;-;3"],
1221773:[238,"1;0,42;3;2;-;2;0,91;117;84,2;3;42,9;20;8;1;1;50,0;2;50,0;11;37,9;1;33,3;14;-;11;8;2;11;-;-;-;-;-;0"],
461937:[1014,"1;2,41;24;5;4;1;2,65;382;84,3;13;52,0;97;38;3;22;40,7;9;42,9;33;41,2;4;36,4;32;11;24;9;7;51;9;6;-;-;-;0"],
663319:[685,"2;0,89;16;4;-;0;1,11;171;84,2;2;33,3;28;9;1;8;40,0;18;46,2;58;56,3;1;20,0;32;24;22;15;4;41;5;3;-;-;-;0"],
868891:[843,"0;1,64;24;7;3;0;1,46;365;85,3;5;38,5;85;11;1;4;28,6;16;41,0;55;52,9;4;36,4;22;13;33;22;8;53;8;3;-;-;-;0"],
491705:[1053,"4;4,23;45;14;4;3;2,10;298;75,8;12;75,0;57;23;3;5;11,9;17;38,6;64;44,8;14;56,0;43;27;16;6;4;58;13;6;-;-;-;0"],
957461:[2593,"5;5,74;98;29;1;4;6,86;452;76,1;7;31,8;87;44;9;22;14,5;66;40,5;171;39,8;6;21,4;189;47;83;52;17;127;35;13;-;-;-;3"],
373189:[1140,"4;3,97;26;13;15;2;1,04;226;78,5;1;25,0;23;20;3;-;-;13;59,1;63;45,3;29;49,2;65;11;29;10;1;30;3;17;-;-;-;0"],
598629:[139,"1;-;9;5;4;3;-;21;77,8;-;-;3;4;3;2;33,3;-;-;6;40,0;4;44,4;12;1;2;1;-;5;1;1;-;-;-;0"],
412366:[966,"1;3,72;21;8;3;2;0,52;217;84,4;11;78,6;30;18;1;2;100,0;2;33,3;46;37,1;15;25,4;38;20;23;9;4;37;9;8;-;-;-;0"],
504882:[761,"1;4,90;38;13;20;0;0,26;70;76,1;1;50,0;8;3;-;1;33,3;4;44,4;52;36,6;25;36,8;58;12;23;11;1;13;3;11;-;-;-;0"],
525287:[2740,"11;10,16;63;28;24;2;0,89;203;72,5;3;42,9;15;12;3;-;-;5;26,3;99;40,4;50;41,3;96;37;34;7;3;33;13;20;-;-;-;4"],
227671:[null,"-;-;-;-;-;-;0,39;699;73,3;246;49,6;-;6;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;99;73,9;8,12;7"],
614328:[1661,"1;1,24;13;2;1;0;0,64;610;89,4;41;64,1;125;16;-;-;-;6;66,7;52;47,7;6;50,0;18;17;62;24;19;94;6;16;-;-;-;1"],
975191:[1586,"2;3,80;47;15;2;5;4,94;347;82,6;14;60,9;61;44;8;16;30,8;95;66,4;136;53,1;7;70,0;83;18;22;16;3;93;16;1;-;-;-;1"],
766258:[1658,"9;5,56;54;21;4;2;3,11;484;84,0;11;55,0;68;31;3;11;22,4;60;58,3;173;58,6;14;48,3;98;64;56;36;8;75;20;10;-;-;-;1"],
489893:[2085,"6;7,89;66;26;7;3;1,90;247;70,4;10;83,3;32;28;7;2;20,0;16;51,6;74;35,9;32;35,2;99;16;32;10;1;50;10;20;-;-;-;8"],
jvmirassol:[3178,"2;2,22;18;6;13;1;0,42;1771;91,6;129;62,9;237;8;1;-;-;5;100,0;131;62,7;99;67,8;31;11;322;16;32;104;1;222;-;-;-;5"],
645602:[null,"-;-;-;-;-;1;0,07;578;58,1;229;35,4;-;2;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;126;71,6;4,91;10"],
223560:[2170,"9;9,80;67;20;19;2;3,06;630;83,1;25;61,0;121;31;5;5;17,2;4;22,2;105;51,2;23;45,1;115;55;53;25;5;67;13;22;-;-;-;0"],
423604:[2262,"4;3,65;57;18;2;4;3,42;554;87,1;15;68,2;53;31;7;18;25,0;24;42,9;100;52,9;9;37,5;60;59;18;9;5;76;7;3;-;-;-;4"],
432773:[2568,"1;0,53;20;7;14;0;0,97;1578;89,7;104;56,5;276;9;2;4;28,6;2;66,7;111;65,7;73;69,5;38;10;229;27;21;88;-;158;-;-;-;6"],
520454:[1057,"0;0,30;4;1;2;0;0,13;659;91,1;49;58,3;-;1;-;-;-;2;66,7;60;67,4;30;66,7;9;8;103;20;13;39;1;59;-;-;-;3","Campeonato Russo 2026/27"],
961046:[390,"2;2,62;16;9;1;1;0,86;119;70,8;6;66,7;25;7;4;2;18,2;9;42,9;23;46,9;2;66,7;27;5;14;7;5;35;8;2;-;-;-;0","Campeonato Saudita 2026/27"],
593382:[2515,"1;1,38;23;3;18;0;0,29;812;83,5;38;34,2;125;7;-;-;-;2;50,0;171;62,0;81;57,9;39;30;331;62;41;86;-;197;-;-;-;4"],
439914:[1015,"1;4,52;39;11;1;0;2,11;316;85,4;15;93,8;67;24;4;6;30,0;19;43,2;54;49,5;3;37,5;61;18;16;14;1;41;13;1;-;-;-;0","Campeonato Italiano 2026/27"],
447661:[961,"1;1,17;22;6;3;2;1,85;724;90,6;31;64,6;113;19;5;10;20,0;5;62,5;42;52,5;8;53,3;7;16;40;13;8;50;7;14;-;-;-;3","Campeonato Italiano 2026/27"],
578872:[2258,"4;3,71;32;7;5;4;3,60;716;87,6;26;57,8;121;27;5;4;15,4;27;54,0;103;41,9;5;19,2;52;30;79;41;15;104;9;12;-;-;-;2"],
378710:[1504,"9;-;-;-;-;3;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-;-","Premier League 2025/26"],
858719:[2285,"3;3,25;31;6;-;10;4,03;1278;91,7;71;84,5;253;36;7;9;69,2;20;54,1;77;37,9;7;41,2;43;15;69;35;17;135;9;14;-;-;-;3","MLS 2026"],
748319:[685,"0;1,24;20;5;4;1;0,54;251;81,8;12;66,7;49;10;2;3;50,0;7;46,7;46;45,1;14;45,2;28;12;70;14;3;43;2;7;-;-;-;0","Premier League 2025/26"],
648020:[990,"0;0,66;6;-;4;0;0,21;656;90,0;30;42,9;104;3;-;-;-;1;100,0;44;71,0;21;65,6;9;11;98;12;9;38;-;67;-;-;-;5","Ligue 1 2026/27"],
907559:[567,"1;0,95;24;8;1;2;0,60;262;83,4;17;77,3;42;8;2;-;-;9;64,3;49;54,4;13;54,2;18;10;39;17;9;41;4;13;-;-;-;2","LaLiga 2026/27"],
814269:[1277,"1;0,67;14;2;-;0;1,80;479;84,0;37;52,9;-;20;1;17;35,4;7;46,7;55;57,9;2;15,4;14;24;68;22;13;48;1;31;-;-;-;3","Campeonato Russo 2026/27"],
1257109:[1492,"2;1,49;17;5;3;0;0,62;582;84,2;29;60,4;119;13;-;2;33,3;17;48,6;117;53,2;13;59,1;29;52;69;36;9;74;3;21;-;-;-;3","Série B 2026"],
860857:[1114,"0;0,90;9;2;9;2;0,44;403;79,8;42;46,7;66;4;2;1;50,0;7;63,6;73;61,9;42;67,7;18;7;112;17;15;30;1;70;-;-;-;4","Liga MX 2026/27"],
403315:[683,"3;-;18;8;-;4;-;538;90,0;69;83,1;-;20;9;9;50,0;17;56,7;43;59,7;1;50,0;16;14;26;11;10;53;4;5;-;-;-;0","Liga do Catar 2026/27"]
}).map(([id,[min,s,liga]])=>[id,{min,liga:liga||"Série A 2026",...Object.fromEntries(s.split(";").map((v,i)=>[CAMPOS[i],v==="-"?null:+v.replace(",",".")]))}]));

// Pontos fortes. Em texto simples: saiu na imprensa (com link). Com "#" na frente: leitura nossa dos números acima.
const FORTES={
288415:[["Pega pênalti","Decisivo em mata-mata"],"https://www.goal.com/br/listas/todos-penaltis-leo-jardim-defendeu-goleiro-vasco-gama/blt7bd3e8496b7a6a50"],
958598:[["#Antecipação","#Passe","#Saída de bola"]],
474589:[["#Passe seguro","#Jogo aéreo","#Disputa de bola"]],
742095:[["#Disputa de bola","#Passe longo"]],
809716:[["#Passe seguro","#Passe longo"]],
989455:[["Antecipação","Desarme","#Condução"],"https://www.netvasco.com.br/n/397791/saldivia-foi-o-zagueiro-com-mais-desarmes-e-interceptacoes-no-brasileiro-mas-o-3-com-mais-erros-que-geraram-chances-ao-adversario"],
1221660:[["Jogo aéreo","Saída de bola"],"https://www.90min.com/pt-br/quem-e-walace-jovem-zagueiro-marcou-gol-empate-vasco-boavista-19-01-2025"],
891353:[["Apoio ao ataque","Força física","#Desarme"],"https://www.terra.com.br/esportes/vasco/lateral-com-passagem-pela-europa-se-aproxima-de-acertar-com-o-vasco,56c26303914c86ff1a17047792e86d8bspkphne8.html"],
670201:[["Cruzamento","Assistências"],"https://www.netvasco.com.br/n/307387/lider-de-cruzamentos-certos-lucas-piton-e-fundamental-na-construcao-das-jogadas-do-vasco"],
412594:[["Velocidade","#Desarme","#Drible"],"https://netvasco.com.br/n/397565/paulo-henrique-aparece-na-8-colocacao-em-ranking-mundial-dos-laterais-mais-rapidos-da-temporada"],
430339:[["Lateral artilheiro","#Jogo aéreo","#Criação"],"https://www.netvasco.com.br/n/378471/duvida-contra-o-botafogo-paulo-henrique-ve-concorrencia-acirrar-com-fase-artilheira-de-puma-no-vasco"],
1355262:[["Joga nas duas laterais"],"https://www.netvasco.com.br/n/377684/vasco-faz-acordo-com-o-nova-iguacu-e-fica-em-definitivo-com-joao-vitor-com-divisao-dos-direitos-economicos"],
576026:[["Leitura de jogo","Liderança","Passe longo"],"https://www.lance.com.br/vasco/como-santiago-sosa-pode-transformar-o-meio-campo-do-vasco-de-pedro-emanuel.html"],
1083966:[["Box to box","Chegada à área","#Jogo aéreo"],"https://www.netvasco.com.br/n/307755/jovem-promessa-do-vasco-volante-cauan-barros-vem-de-tribo-indigena-conheca-sua-historia"],
135617:[["Liderança","#Passe longo","#Gols vindo de trás"],"https://www.lance.com.br/vasco/de-criticado-a-capitao-thiago-mendes-vive-redencao-e-vira-pilar-do-vasco-em-2026.html"],
239294:[["#Passe seguro","#Desarme"]],
1221773:[["Personalidade","Joga de frente para o gol"],"https://folhadoleste.com.br/?p=171397"],
364261:[["#Passe seguro","#Passe longo"]],
991134:[["Criação","Condução","Chute de fora"],"https://www.terra.com.br/amp/esportes/vasco/como-joga-lescano-reforco-do-vasco-apresenta-caracteristicas,156a15d547ee4517fcafb54afd7286566smjf2xd.html"],
974652:[["Um contra um","Passe","#Criação"],"https://www.netvasco.com.br/n/376660/johan-rojas-em-sua-apresentacao-no-vasco-estar-aqui-e-um-grande-sonho"],
957461:[["Velocidade","Drible","Joga nos dois lados"],"https://www.supervasco.com/noticias/perfil-que-cobre-o-millonarios-avalia-andres-gomez-reforco-do-vasco-424518.html"],
373189:[["#Presença de área","#Pontaria"]],
461937:[["Leitura de jogo","#Criação","#Cruzamento"],"https://www.netvasco.com.br/n/358130/amigos-e-familiares-falam-sobre-nuno-moreira-arma-do-vasco-no-brasileiro"],
663319:[["Velocidade","Drible","Profundidade"],"https://www.lance.com.br/vasco/contratacao-mais-cara-desempenho-discreto-marino-vive-inicio-frustrante-no-vasco.html"],
868891:[["Drible","Intensidade"],"https://www.netvasco.com.br/n/383237/adson-aproveita-chance-e-ganha-moral-com-renato-gaucho"],
491705:[["Movimentação","Entra na área","#Volume de finalização","#Criação"],"https://www.lance.com.br/vasco/bastidores-colidio-e-visto-como-segundo-atacante-pelo-vasco.html","O Vasco o vê como segundo atacante, e não como centroavante de referência. Parte da ponta esquerda, vem para dentro e aparece na área para finalizar: são 45 chutes em 1.053 minutos no Brasileirão 2026. Também já foi testado de centroavante."],
1364577:[["Finalização","Decisivo em finais","Versatilidade"],"https://www.netvasco.com.br/n/353163/conheca-andrey-fernandes-o-1-jogador-nascido-em-2008-a-atuar-nos-profissionais-do-vasco","Craque da base. Chuta com os dois pés e joga de centroavante, segundo atacante ou ponta. Em 2026 fez 46 gols em 54 jogos pelo sub-20, segundo a CBF, com dois gols na final do Brasileiro e três na Supercopa. Foi campeão sul-americano sub-17 pelo Brasil em 2025. No time principal ainda é novidade: 47 minutos no Brasileirão 2026."],
1005582:[["Pega pênalti","Decisivo em finais"],"https://www.ogol.com.br/noticias/heroi-do-brasileirao-sub-20-debaixo-das-traves-phillipe-gabriel-ja-foi-artilheiro-contra-o-fla-e-pede-passagem-no-profissional/1194520","Goleiro de 1,96 m. Foi o menos vazado do Brasileiro Sub-20 de 2026, com 22 gols sofridos em 24 jogos, e eleito o melhor em campo na final contra o Palmeiras. Na decisão do Carioca Sub-20, pegou dois pênaltis. Jogou o Mundial sub-17 de 2023 e treinou com a Seleção de base em novembro de 2026. Ainda não estreou no profissional."],
598629:[["Finalização","Presença de área","Ataque ao espaço"],"https://www.lance.com.br/vasco/como-joga-bruno-duarte-novo-reforco-do-vasco.html"],
412366:[["#Passe","#Criação"]],
504882:[["Jogo aéreo","Presença de área"],"https://www.netvasco.com.br/n/379380/spinelli-vive-primeiro-classico-pelo-vasco"],
525287:[["Jogo aéreo","Finalização","Pivô"],"https://www.supervasco.com/noticias/como-joga-carlos-vinicius-atacante-na-mira-do-vasco-459623.html"],
766258:[["Drible em velocidade","Passe","Finalização"],"https://www.90min.com/pt-br/corinthians-kaio-cesar-al-hilal"],
975191:[["Drible","#Criação"],"https://folhadoleste.com.br/vasco-henry-mosquera-ranking-dribles-brasileirao/","Joga na ponta esquerda, e também na direita e como meia-atacante. Em 2026 fez 3 gols e 6 assistências em 44 jogos. Ponto de atenção: são nove lesões e 397 dias parado desde que chegou ao Brasil, segundo levantamento do Transfermarkt citado pelo Terra."],
423604:[["#Cava faltas","#Passe seguro"]],
1257109:[["Marcação","Construção","Chegada à área"],"https://diariodorio.com/esporte/2026/11/11/veja-quanto-o-vasco-topa-pagar-ao-goias-para-contratar-o-volante-lucas-rodrigues.html"],
860857:[["Jogo aéreo","Disputa física"],"https://www.lance.com.br/numeros-da-bola/numeros-de-joaquim-no-brasileiro-mostram-como-o-zagueiro-pode-ser-util-ao-santos.html"],
jvmirassol:[["Saída de bola","Jogo aéreo","Proteção da área"],"https://netvasco.com.br/n/396076/vasco-estaria-interessado-no-zagueiro-joao-victor-do-mirassol"],
432773:[["Saída de bola","Velocidade","#Jogo aéreo"],"https://www.ogol.com.br/noticias/por-que-o-cruzeiro-insistiu-em-fabricio-bruno-explicamos-/731394"],
520454:[["Construção","#Passe seguro","#Disputa de bola"],"https://www.netflu.com.br/nino-comenta-sobre-ser-chamado-de-zagueiro-construtor/"],
961046:[["Drible","Velocidade","Condução"],"https://targetscouting.com/2024/05/01/matheus-goncalves-flamengo-scout-report","Ponta canhoto que joga pela direita e corta para dentro; também faz a meia. Muda de direção rápido, conduz com a bola colada e enxerga bem o companheiro que ataca as costas da defesa, mas ainda oscila no drible e perde bolas no contato físico. No Flamengo, o Sofascore contou 75 dribles certos em 54 jogos. No Al-Ahli perdeu espaço por causa do limite de estrangeiros: são só 390 minutos no Campeonato Saudita 2026/27, com 2 gols e 1 assistência, então leia as taxas com cautela."],
593382:[["Duelos","Velocidade","Jogo aéreo"],"https://www.terra.com.br/esportes/coritiba/jacy-maranhao-como-o-zagueiro-virou-destaque-do-coritiba,fe0ac559fe40ffda0a5597bed098b842st7t4cj2.html","Zagueiro agressivo, que sai para o duelo e ganha tanto pelo chão quanto pelo alto. É rápido para o tamanho: chegou a 36,5 km/h em 2026. Já foi volante. Contra o Corinthians fez 25 ações defensivas, recorde do Brasileirão 2026 segundo o Sofascore. Foi capitão do Coritiba e jogou 33 partidas da Série A. O ponto fraco é o passe longo: acerta 34%."],
439914:[["Velocidade","Drible","#Volume de finalização","#Criação"],"https://m.supervasco.com/noticias/jornalista-traz-atualizacao-sobre-o-atacante-yeboah-especulado-no-vasco-455046.html","Atacante canhoto que parte da direita para o meio e também joga como segundo atacante. Tenta muito: finaliza 3,5 vezes por jogo. Na Série B italiana 2025/26 fez 10 gols e 9 assistências em 34 partidas; na primeira divisão, em 2026/27, caiu para 1 gol em 15 jogos, com chances para ter feito mais de 4 (gols esperados). Disputou a Copa de 2026 pelo Equador."],
447661:[["Passe","Construção","Condução","#Passe longo"],"https://totalfootballanalysis.com/player-analysis/douglas-luiz-scout-report-nottingham-forest-2025-2026-analysis-tactics","Volante que organiza o time de trás. Quebra linhas com o passe, inverte o jogo e avança com a bola quando abre espaço. Joga de primeiro ou de segundo volante. Voltou à Juventus depois de empréstimos ao Nottingham Forest e ao Aston Villa e virou titular: 12 jogos no Campeonato Italiano 2026/27, 1 gol, 2 assistências e 90,6% dos passes certos. Teve lesões musculares em 2025."],
578872:[["Chegada à área","#Condução"],"https://www.correio24horas.com.br/esportes/o-seis-que-vira-nove-jean-lucas-mostra-veia-artilheira-em-passagem-pelo-bahia-0725","Segundo volante que pisa na área como elemento surpresa; foi assim que marcou a maioria dos gols pelo Bahia. Conduz bem e já jogou mais adiantado, como meia, com Rogério Ceni. No Brasileirão 2026 fez 4 gols e deu 4 assistências em 33 jogos. Perde mais disputas do que ganha (42%) e é fraco pelo alto (19%)."],
523363:[["Saída de bola"],"https://paponacolina.com.br/kaio-pantaleao-no-vasco-botafogo-preco-minimo/","Zagueiro experiente, visto no Vasco como jogador de boa saída de bola. Rompeu ligamentos do joelho esquerdo em outubro de 2025 e ficou 413 dias fora. Voltou em novembro de 2026 e jogou só 213 minutos no Brasileirão, pouco para calcular taxas. Em 2025, antes da lesão, tinha 935 minutos na Série A, com nota média 7,09 no FotMob."],
378710:[["Jogo aéreo","Ataque ao espaço","Pressão alta","#Finalização"],"https://trivela.com.br/inglaterra/retorno-everton-melhor-para-richarlison-tottenham/","Centroavante móvel e agressivo. Ataca os cruzamentos, briga pela bola aérea, pressiona os zagueiros e puxa a primeira linha de marcação quando o time sobe. Se movimenta o tempo todo para atacar o espaço entre o lateral e o zagueiro e também cai pela esquerda, cortando para dentro. Vive mais de força e arranque do que de drible. Na Premier League 2025/26 fez 9 gols e 3 assistências em 1.504 minutos, segundo o FotMob; em 2026/27 jogou só 68 minutos até agora."],
858719:[["Passe","#Passe longo","#Assistências"],"https://www.intermiami.news/transfers/get-to-know-telasco-segovia-the-man-tipped-to-replace-diego-gomez-at-inter-miami/"],
748319:[["Chute de fora da área","Visão de jogo","Chegada à área"],"https://www.goal.com/br/listas/como-joga-carlos-alcaraz-reforco-flamengo-meio-campo/blt9ef781d8f8b92ee0"],
648020:[["Usa os dois pés","Velocidade","Duelos"],"https://trivela.com.br/franca/trunfos-alexsandro-voltar-selecao-brasileira-lille-davide-ancelotti/"],
907559:[["#Volume de finalização","#Disputa de bola"]],
614328:[["#Passe seguro","#Passe longo"]],
403315:[["#Criação","#Passe longo"]],
489893:[["#Presença de área","#Volume de finalização"]],
223560:[["#Finalização","#Chegada à área","#Cabeceio"]],
814269:[["#Cruzamento","#Disputa de bola"]],
227671:[["#Passe longo","#Defesas acima do esperado"]],
645602:[["#Defesas acima do esperado","#Jogos sem sofrer gol"]]
};

// Taxas mostradas para cada posição: [nome, como se calcula, função(s), unidade, meta]
const p9=k=>s=>s.min&&s[k]!=null?s[k]/s.min*90:null,pc=k=>s=>s[k];
const T={
antecipa:["Antecipação","interceptações por jogo",p9("inter")],desarme:["Desarmes","por jogo",p9("desarmes")],aereo:["Jogo aéreo","disputas pelo alto vencidas",pc("aerP"),"%"],disputa:["Disputas vencidas","pelo chão e pelo alto",pc("dispP"),"%"],passe:["Passe certo","do total de passes",pc("passeP"),"%"],quebra:["Passe que quebra linha","por jogo",p9("quebra")],recupera:["Bolas recuperadas","por jogo",p9("recup")],chance:["Chances criadas","por jogo",p9("chances")],cruza:["Cruzamento certo","do total de cruzamentos",pc("cruzP"),"%"],drible:["Dribles certos","por jogo",p9("dribles")],dribP:["Acerto no drible","das tentativas",pc("dribP"),"%"],xa:["Assistência esperada","xA por jogo",p9("xa")],chute:["Finalizações","por jogo",p9("chutes")],area:["Toques na área","do rival, por jogo",p9("area")],ga:["Gols e assistências","por jogo",s=>s.min?((s.gols||0)+(s.assist||0))/s.min*90:null],gol:["Gols","por jogo",p9("gols")],pontaria:["Pontaria","finalizações no alvo",s=>s.chutes&&s.alvo!=null?s.alvo/s.chutes*100:null,"%"],defesa:["Defesas","dos chutes no alvo",pc("defP"),"%"],evita:["Gols evitados","em relação ao esperado",pc("evitados")],zero:["Jogos sem sofrer gol","no campeonato",pc("semGol")],longo:["Passe longo certo","do total de longos",pc("longoP"),"%"]};
const LAT=["desarme","chance","cruza","drible","disputa","aereo"],VOLS=["desarme","antecipa","recupera","disputa","passe","quebra"],PON=["drible","dribP","chance","chute","ga","area"];
const TAXAS={GOL:["defesa","evita","zero","longo","passe"],ZAG:["antecipa","aereo","desarme","disputa","passe","quebra"],LD:LAT,LE:LAT,VOL:VOLS,MC:VOLS,MEI:["chance","xa","passe","quebra","drible","chute"],PD:PON,PE:PON,SA:["gol","chute","area","chance","drible","ga"],CA:["gol","chute","pontaria","aereo","area","chance"]};
const GRUPO={GOL:"goleiros",ZAG:"zagueiros",LD:"laterais",LE:"laterais",VOL:"volantes e meias centrais",MC:"volantes e meias centrais",MEI:"meias ofensivos",PD:"pontas",PE:"pontas",SA:"atacantes de área",CA:"atacantes de área"};

// Passaram pelas categorias de base do Vasco antes de subir
const BASE=[1083887,1221660,643119,1082692,1355262,1083966,1159259,1221773,1083969,447661,1005582,1364577];
// No clube desde antes de 2026: já conhecem a casa, mesmo com poucos minutos neste ano
// Chegaram no meio de 2026: poucos minutos não contam contra eles
// Reforços que já são do Vasco para 2027, mas ainda não jogaram pelo clube
const REFORCO=[525287];
// As funções também saem dos jogos por posição em mapas.js; aqui ficam só os casos que precisam de ajuste.
// Jogador com mais de uma função de origem (faz) que se adapta a outra (quase) ou que não serve para outra (nao). Vale antes da tabela ENCAIXE.
const FUNCOES={439914:{faz:["SA","PD","CA"],quase:["PE","MEI"],nao:[]},491705:{faz:["SA","PE","CA"],quase:["PD","MEI"],nao:[]},957461:{faz:["PE","PD"],quase:["SA","CA"],nao:[]},1364577:{faz:["CA","SA"],quase:["PE","PD","MEI"],nao:[]},578872:{faz:["MC","VOL"],quase:["MEI"],nao:[]},748319:{faz:["MC"],quase:["VOL"],nao:["PD","PE","MD","ME","CA"]}}; // Alcaraz: meia, pelo centro
const CHEGOU=[742095,576026,991134,491705,598629];
const CASA=[239294,862574,809716,696693];

// Tipo de negócio: [tipo, detalhe]. Tipos em TIPOS.
const TIPOS={livre:"Fim de contrato",compra:"Compra",emprestimo:"Empréstimo",opcao:"Empréstimo com compra",rescisao:"Rescisão",indef:"Formato indefinido"};
const NEGOCIO={
961046:["opcao","Vasco quer empréstimo com compra; o Al-Ahli só vende."],439914:["compra","Contrato com o Venezia até 2030."],593382:["compra","Coritiba pede cerca de € 4 mi."],523363:["compra","Botafogo aceita a partir de € 1 mi, se a Justiça liberar."],447661:["indef","Contrato com a Juventus até 2029."],578872:["indef","Contrato com o Bahia até 2028."],
766258:["compra","Al-Hilal só quer vender; conversa parada."],378710:["compra","Tottenham; contrato até junho de 2027."],975191:["compra","Fechada com o Bragantino por € 4,5 mi."],423604:["livre","Não renova com o Grêmio."],1257109:["compra","A proposta também incluiu jogadores do Vasco."],860857:["compra","Tigres pede US$ 6 mi."],jvmirassol:["indef","Contrato com o Mirassol até 2027."],432773:["compra","Contrato com o Cruzeiro até 2030."],520454:["compra","Contrato com o Zenit até 2028."],858719:["opcao","Vasco quer empréstimo; o Inter Miami prefere vender."],748319:["opcao","Vasco quer empréstimo; o Everton prefere vender."],648020:["compra","Contrato com o Lille até 2028."],907559:["compra","Contrato com o Betis até 2030."],614328:["compra","Contrato até 2028."],403315:["compra","Multa de € 20 mi."],489893:["rescisao","Tenta sair do Corinthians na Justiça."],223560:["indef","Só sondagem até aqui."],814269:["compra","Contrato com o Zenit até 2030."],227671:["livre","Contrato com o Bragantino acaba em dezembro."],645602:["compra","Contrato com o Vitória até 2028."],275412:["indef","Contrato com o Santos até 2027."],
891353:["opcao","Emprestado pelo Nottingham Forest, com opção de compra."],474589:["emprestimo","Cedido pelo Galatasaray até dezembro."],742095:["opcao","Emprestado pelo Copenhagen até junho de 2027, com opção de compra."],239294:["livre","Contrato acaba em dezembro."]};

// Avaliação anterior no Transfermarkt (€ mi), para comparar com a atual
const VALOR_ANTES={961046:9,439914:5.5,593382:3,523363:1.8,447661:18,578872:15,288415:7,438682:.9,1083887:.05,958598:12,474589:8,742095:6,809716:4,989455:1.2,891353:12,670201:6,643119:.7,1082692:.6,412594:6,430339:2,1355262:.5,576026:8,1083966:7,135617:1,862574:1.2,239294:.6,1221773:5,364261:.8,991134:7.5,974652:3.8,1083969:1,957461:15,373189:1.5,461937:7,663319:4,868891:2.5,696693:1.2,491705:6,598629:4,412366:4,504882:3,423604:8,525287:6,766258:5,489893:23,227671:.9,614328:3.5,975191:5,648020:15,432773:12,520454:10,858719:4.5,748319:15,223560:1,645602:4,275412:2,jvmirassol:1.5};

// Adaptação dos alvos: onde joga hoje e se já atuou por clubes da Série A
const LIGAS={brA:["Série A do Brasil",3,"da"],eur:["liga forte da Europa",2.5,"de uma"],mex:["Liga MX",2,"da"],rus:["Campeonato Russo",2,"do"],brB:["Série B do Brasil",1.25,"da"],cat:["Liga do Catar",.75,"da"],mls:["MLS",1.5,"da"],sau:["Campeonato Saudita",1.5,"do"],outra:["outra liga",1,"de"]}; // [nome, força, artigo]
const ONDE={961046:["sau",1],439914:["eur",0],593382:["brA",1],523363:["brA",1],447661:["eur",1],578872:["brA",1],378710:["eur",1],525287:["brA",1],766258:["brA",1],975191:["brA",1],423604:["brA",1],1257109:["brB",0],860857:["mex",1],jvmirassol:["brA",1],432773:["brA",1],520454:["rus",1],858719:["mls",0],748319:["eur",1],648020:["eur",0],907559:["eur",0],614328:["brA",1],403315:["cat",1],489893:["brA",1],223560:["brA",1],814269:["rus",1],227671:["brA",1],645602:["brA",1],275412:["brA",1]};
const PAIS={Brasil:"BRA",Argentina:"ARG",Uruguai:"URU",Colômbia:"COL",Portugal:"POR",Angola:"ANG",Gana:"GAN",Venezuela:"VEN",Equador:"EQU"};
