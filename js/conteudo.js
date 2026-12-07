/* GeneZoom · conteúdos dos pilares
   Todos os textos científicos estão em RASCUNHO até a Ruxy os rever.
   Para marcar um bloco como revisto, muda rev:false para rev:true (o selo "Rascunho" desaparece).
   O glossário é aplicado automaticamente: a primeira ocorrência de cada termo em cada bloco fica sublinhada. */
window.GZC = {

/* ---------- Glossário ---------- */
/* f: formas da palavra (expressão regular, sem distinguir maiúsculas). Ordem: termos compostos primeiro. */
GLOS: [
 {id:'variante-patogenica',t:'Variante patogénica',f:'variantes? patogénicas?',d:'Variante com provas suficientes de que causa ou contribui para uma doença. É uma das cinco classes usadas na clínica, a par de provavelmente patogénica, de significado incerto, provavelmente benigna e benigna.',rev:false},
 {id:'arnm',t:'ARN mensageiro (ARNm)',f:'ARN mensageiros?|ARNm',d:'Cópia temporária de um gene, feita de ARN, que sai do núcleo e serve de molde ao ribossoma para fazer uma proteína.',rev:false},
 {id:'pares-de-bases',t:'Par de bases',f:'pares de bases|par de bases',d:'Duas bases ligadas em cadeias opostas do ADN: A com T, C com G. É também a unidade usada para medir o comprimento do ADN (pb).',rev:false},
 {id:'grelha',t:'Grelha de leitura',f:'grelhas? de leitura',d:'A forma de dividir uma sequência em codões, de três em três letras. Inserir ou apagar uma ou duas letras desloca a grelha e muda todos os codões seguintes.',rev:false},
 {id:'ligada-x',t:'Herança ligada ao X',f:'ligad[ao]s? ao X',d:'Padrão de herança dos genes do cromossoma X. Como quem tem cromossomas XY só tem um X, as doenças recessivas ligadas ao X manifestam-se sobretudo em rapazes.',rev:false},
 {id:'adn',t:'ADN',f:'ADN',d:'Ácido desoxirribonucleico. A molécula em dupla hélice que guarda a informação genética, escrita com quatro letras: A, T, C e G.',rev:false},
 {id:'arn',t:'ARN',f:'ARN',d:'Ácido ribonucleico. Parecido com o ADN, mas normalmente com uma só cadeia e com uracilo (U) em vez de timina (T). Tem vários papéis, entre eles levar a informação de um gene até ao ribossoma.',rev:false},
 {id:'genoma',t:'Genoma',f:'genomas?',d:'Toda a informação genética de um organismo. Um conjunto completo de cromossomas humanos tem cerca de 3,1 mil milhões de pares de bases.',rev:false},
 {id:'gene',t:'Gene',f:'genes?',d:'Troço de ADN com instruções para fazer um produto com função, quase sempre uma proteína. Temos cerca de 20 000 genes que codificam proteínas.',rev:false},
 {id:'alelo',t:'Alelo',f:'alelos?',d:'Cada versão possível de um gene. Para a maioria dos genes tens dois alelos: um herdado da mãe e outro do pai.',rev:false},
 {id:'cromossoma',t:'Cromossoma',f:'cromossomas?',d:'Uma molécula de ADN muito longa, enrolada em proteínas. As células humanas têm normalmente 46, em 23 pares.',rev:false},
 {id:'autossoma',t:'Autossoma',f:'autossomas?|autossómic[ao]s?',d:'Qualquer cromossoma que não seja sexual. Temos 22 pares de autossomas, numerados de 1 a 22.',rev:false},
 {id:'nucleotido',t:'Nucleótido',f:'nucleótidos?',d:'A unidade do ADN e do ARN: um açúcar, um grupo fosfato e uma base (A, T, C ou G no ADN; U em vez de T no ARN).',rev:false},
 {id:'codao',t:'Codão',f:'codões|codão',d:'Grupo de três letras seguidas no ARN mensageiro. Cada codão corresponde a um aminoácido ou a um sinal de paragem.',rev:false},
 {id:'aminoacido',t:'Aminoácido',f:'aminoácidos?',d:'As peças que formam as proteínas. Há 20 aminoácidos comuns, e a ordem em que se juntam define a forma e a função da proteína.',rev:false},
 {id:'proteina',t:'Proteína',f:'proteínas?',d:'Cadeia de aminoácidos dobrada numa forma 3D. As proteínas fazem quase todo o trabalho na célula: aceleram reações, transportam moléculas, dão estrutura, levam sinais.',rev:false},
 {id:'ribossoma',t:'Ribossoma',f:'ribossomas?',d:'A máquina da célula que lê o ARN mensageiro e junta os aminoácidos pela ordem certa para formar uma proteína.',rev:false},
 {id:'transcricao',t:'Transcrição',f:'transcrição',d:'O primeiro passo para usar um gene: a informação do ADN é copiada para uma molécula de ARN.',rev:false},
 {id:'traducao',t:'Tradução',f:'tradução',d:'A leitura do ARN mensageiro pelo ribossoma, codão a codão, para fazer uma proteína.',rev:false},
 {id:'exao',t:'Exão',f:'exões|exão',d:'Parte de um gene que fica no ARN final, depois de os intrões serem cortados.',rev:false},
 {id:'intrao',t:'Intrão',f:'intrões|intrão',d:'Parte de um gene que é copiada para ARN mas cortada antes de a proteína ser feita.',rev:false},
 {id:'histona',t:'Histona',f:'histonas?',d:'Proteínas à volta das quais o ADN se enrola. Oito histonas com ADN à volta formam um nucleossoma.',rev:false},
 {id:'nucleossoma',t:'Nucleossoma',f:'nucleossomas?',d:'A unidade básica de empacotamento do ADN: cerca de 147 pares de bases enrolados à volta de oito histonas.',rev:false},
 {id:'cromatina',t:'Cromatina',f:'cromatina',d:'O ADN junto com as proteínas que o empacotam. Pode estar mais solta (genes acessíveis) ou mais compacta (genes silenciados).',rev:false},
 {id:'centromero',t:'Centrómero',f:'centrómeros?',d:'A zona estreita de um cromossoma onde as duas cópias (cromatídeos) ficam unidas antes da divisão celular.',rev:false},
 {id:'cariotipo',t:'Cariótipo',f:'cariótipos?',d:'O conjunto dos cromossomas de uma célula, fotografados e ordenados por tamanho. Permite ver alterações grandes, como um cromossoma a mais.',rev:false},
 {id:'mutacao',t:'Mutação',f:'mutações|mutação',d:'Alteração na sequência do ADN. Na clínica prefere-se dizer variante, porque muitas alterações são inofensivas.',rev:false},
 {id:'variante',t:'Variante',f:'variantes?',d:'Uma diferença na sequência de ADN em relação a uma sequência de referência. Pode ser benigna, de significado incerto ou patogénica.',rev:false},
 {id:'germinativa',t:'Variante germinativa',f:'germinativas?',d:'Variante presente nos óvulos ou espermatozoides. Pode passar aos filhos e fica em todas as células do corpo deles.',rev:false},
 {id:'somatica',t:'Variante somática',f:'somáticas?',d:'Variante que surge numa célula do corpo depois da conceção. Só passa às células que descendem dela e não se transmite aos filhos.',rev:false},
 {id:'genotipo',t:'Genótipo',f:'genótipos?',d:'Os alelos que uma pessoa tem para um ou mais genes.',rev:false},
 {id:'fenotipo',t:'Fenótipo',f:'fenótipos?',d:'As características observáveis de uma pessoa, que resultam do genótipo, do ambiente e do acaso.',rev:false},
 {id:'homozigotico',t:'Homozigótico',f:'homozigótic[ao]s?',d:'Que tem dois alelos iguais de um gene.',rev:false},
 {id:'heterozigotico',t:'Heterozigótico',f:'heterozigótic[ao]s?',d:'Que tem dois alelos diferentes de um gene.',rev:false},
 {id:'dominante',t:'Dominante',f:'dominantes?',d:'Padrão em que basta um alelo para a característica aparecer.',rev:false},
 {id:'recessivo',t:'Recessivo',f:'recessiv[ao]s?',d:'Padrão em que são precisos os dois alelos alterados para a característica aparecer.',rev:false},
 {id:'portador',t:'Portador',f:'portador(?:a|es|as)?',d:'Pessoa com um alelo alterado de um gene recessivo e um alelo funcional. Normalmente não tem sintomas, mas pode transmitir o alelo.',rev:false},
 {id:'penetrancia',t:'Penetrância',f:'penetrância',d:'A proporção de pessoas com uma variante que chegam a manifestar a doença ou característica. Quando é inferior a 100 %, diz-se incompleta.',rev:false},
 {id:'expressividade',t:'Expressividade',f:'expressividade',d:'O grau em que uma característica se manifesta. A mesma variante pode dar sintomas leves numa pessoa e graves noutra.',rev:false},
 {id:'multifatorial',t:'Multifatorial',f:'multifatoriais|multifatorial',d:'Característica que depende de muitos genes e do ambiente, como a altura ou o risco de diabetes tipo 2.',rev:false},
 {id:'epigenetica',t:'Epigenética',f:'epigenétic[ao]s?',d:'Marcas químicas no ADN e nas histonas que ajudam a ligar ou desligar genes sem mudar a sequência de letras.',rev:false},
 {id:'mitocondria',t:'Mitocôndria',f:'mitocôndrias?|mitocondria(?:l|is)',d:'Estrutura da célula que produz energia. Tem o seu próprio ADN, pequeno e circular, herdado quase sempre só da mãe.',rev:false},
 {id:'crispr',t:'CRISPR',f:'CRISPR',d:'Ferramenta que corta o ADN num sítio escolhido para o editar. Foi adaptada de um sistema de defesa das bactérias contra vírus.',rev:false},
 {id:'trissomia',t:'Trissomia',f:'trissomias?',d:'Ter três cópias de um cromossoma em vez de duas. A mais frequente à nascença é a trissomia 21 (síndrome de Down).',rev:false}
],

/* ---------- O Básico ---------- */
/* img: render do Blender (assets/renders) ou vis: ilustração em SVG. min: resumo de 1 minuto. mais: versão longa. */
BASICO: [
 {id:'celula',t:'A célula e o genoma',k:'Onde tudo começa',img:'cell',num:['≈ 6 mil milhões','de letras de ADN no núcleo de cada célula'],rev:false,
  min:'<p>O teu corpo é feito de dezenas de biliões de células. Quase todas guardam no núcleo uma cópia completa do teu genoma: as instruções para construir e manter o organismo. Um neurónio e uma célula do fígado têm o mesmo genoma. São diferentes porque cada uma usa um conjunto diferente de genes.</p>',
  mais:'<h3>Onde está o ADN</h3><p>Nas células humanas, quase todo o ADN está no núcleo, dividido em 46 cromossomas. Uma pequena parte está nas mitocôndrias, as estruturas que produzem energia. O ADN mitocondrial é circular, tem 37 genes e herda-se quase sempre só da mãe.</p><h3>Exceções</h3><p>Os glóbulos vermelhos maduros perdem o núcleo, por isso não têm genoma nuclear. Os óvulos e os espermatozoides têm só metade: 23 cromossomas. Na fecundação, as duas metades juntam-se e voltam a ser 46.</p><h3>Mesmo genoma, células diferentes</h3><p>Cada tipo de célula liga um conjunto próprio de genes. Os genes da hemoglobina estão muito ativos nos precursores dos glóbulos vermelhos e praticamente desligados nos neurónios. Esta regulação depende de proteínas que se prendem ao ADN e de marcas epigenéticas, que mudam a forma como o ADN está empacotado sem mudar a sequência de letras.</p>',
  tenta:[['percurso','Viaja da célula até à proteína, em 3D']]},
 {id:'adn',t:'ADN: o código',k:'A molécula da informação',img:'helix',num:['≈ 2 metros','de ADN em cada célula, se o esticasses'],rev:false,
  min:'<p>O ADN é uma molécula comprida com a forma de uma escada torcida: a dupla hélice. Cada degrau é um par de bases, e as bases emparelham sempre da mesma maneira: A com T, C com G. A informação está na ordem das letras, como numa frase. O mesmo alfabeto de quatro letras é usado por todos os seres vivos.</p>',
  mais:'<h3>De que é feito</h3><p>Cada unidade, o nucleótido, tem três partes: um açúcar (a desoxirribose), um grupo fosfato e uma de quatro bases: adenina (A), timina (T), citosina (C) e guanina (G). Os açúcares e os fosfatos formam os corrimãos da escada; as bases ficam viradas para dentro.</p><h3>Porque é que as cadeias se completam</h3><p>A e T ligam-se por duas pontes de hidrogénio, C e G por três. Como cada base só encaixa com o seu par, cada cadeia contém a informação da outra. Quando a célula se divide, as duas cadeias separam-se e cada uma serve de molde para uma nova. Cada molécula nova fica com uma cadeia antiga e uma nova: é a replicação semiconservativa.</p><h3>Quanto ADN temos</h3><p>Um conjunto completo de cromossomas tem cerca de 3,1 mil milhões de pares de bases. Como herdamos um conjunto de cada progenitor, cada célula tem o dobro. Só cerca de 1 a 2 % deste ADN codifica proteínas. O resto inclui regiões que controlam quando e onde os genes são usados, genes de ARN e muitas sequências repetidas, algumas com funções que ainda estamos a perceber.</p>',
  tenta:[['tradutor','Lê um gene a sério no tradutor de ADN'],['percurso','Vê a dupla hélice em 3D']]},
 {id:'cromossomas',t:'Cromossomas',k:'Como 2 metros cabem num núcleo',img:'chromosome',num:['46','cromossomas, em 23 pares'],rev:false,
  min:'<p>Para caber no núcleo, o ADN enrola-se à volta de proteínas chamadas histonas e dobra-se várias vezes. Cada molécula de ADN assim empacotada é um cromossoma. Temos 46, organizados em 23 pares: um cromossoma de cada par veio da mãe, o outro do pai. O 23.º par são os cromossomas sexuais, normalmente XX ou XY.</p>',
  mais:'<h3>Do fio ao cromossoma</h3><p>O ADN dá quase duas voltas a cada grupo de oito histonas e forma um nucleossoma, como contas num fio. Este colar enrola-se e dobra-se em cromatina. Só quando a célula se vai dividir é que os cromossomas se compactam ao máximo e ganham a forma de X dos livros: são duas cópias idênticas (cromatídeos) unidas pelo centrómero.</p><h3>Tamanhos e moradas</h3><p>Os 22 pares de autossomas estão numerados mais ou menos por tamanho. O cromossoma 1 é o maior, com cerca de 248 milhões de pares de bases; o 21 é o mais pequeno, com cerca de 46 milhões. Cada cromossoma tem um braço curto (p) e um braço longo (q). Quando é corado, mostra um padrão de bandas claras e escuras que serve para dar moradas aos genes: o BRCA1, por exemplo, fica em 17q21.</p><h3>O cariótipo</h3><p>Fotografar e ordenar os cromossomas de uma célula dá o cariótipo. Permite ver alterações grandes, como um cromossoma a mais: na trissomia 21 (síndrome de Down) há três cópias do cromossoma 21.</p>',
  tenta:[['explorar','Abre o mapa dos 24 cromossomas e aproxima-te até aos genes'],['percurso','Desenrola um cromossoma em 3D']]},
 {id:'genes',t:'Genes',k:'As instruções',vis:'gene',num:['≈ 20 000','genes que codificam proteínas'],rev:false,
  min:'<p>Um gene é um troço de ADN com as instruções para fazer um produto, quase sempre uma proteína. Temos cerca de 20 000 genes que codificam proteínas, espalhados pelos cromossomas. Como os cromossomas vêm aos pares, tens duas cópias de cada gene. Cada versão de um gene chama-se alelo.</p>',
  mais:'<h3>Como é um gene</h3><p>Um gene tem sequências que controlam quando e quanto é usado (o promotor e outras regiões reguladoras) e a parte que é copiada para ARN. Nos genes humanos, essa parte está dividida em exões, que ficam no ARN final, e intrões, que são cortados pelo caminho.</p><h3>O tamanho não diz tudo</h3><p>O gene DMD, da distrofina, ocupa cerca de 2,2 milhões de pares de bases. O gene da insulina tem cerca de 1400. E o número de genes não mede a complexidade de um organismo: o arroz tem mais genes do que nós.</p><h3>Genes que não fazem proteínas</h3><p>Há milhares de genes cujo produto final é ARN. Alguns são essenciais para fazer proteínas, como os ARN ribossómicos e de transferência; outros regulam a atividade de outros genes.</p>',
  tenta:[['explorar','Procura um gene no mapa do genoma']]},
 {id:'proteina',t:'Do ADN à proteína',k:'Transcrição e tradução',vis:'codon',num:['64','codões para 20 aminoácidos'],rev:false,
  min:'<p>Para usar um gene, a célula copia-o para uma molécula de ARN mensageiro: é a transcrição. Esse ARN sai do núcleo e chega a um ribossoma, que o lê de três em três letras. Cada grupo de três, o codão, corresponde a um aminoácido. O ribossoma junta os aminoácidos pela ordem certa e forma uma proteína: é a tradução.</p>',
  mais:'<h3>Transcrição</h3><p>No núcleo, uma enzima (a ARN polimerase) abre o ADN e copia uma das cadeias para ARN. O ARN usa uracilo (U) no lugar da timina (T). Antes de sair do núcleo, os intrões são cortados e os exões unidos: chama-se a isto splicing.</p><h3>O código genético</h3><p>Há 64 codões possíveis: 61 indicam aminoácidos e 3 são sinais de paragem (UAA, UAG e UGA). O AUG marca o início e corresponde à metionina. Como há mais codões do que aminoácidos, vários codões dão o mesmo aminoácido: o código é redundante. É também quase universal: é o mesmo em bactérias, plantas e pessoas.</p><h3>Da cadeia à forma</h3><p>A cadeia de aminoácidos dobra-se numa forma 3D própria, e é essa forma que decide o que a proteína faz: transportar oxigénio, como a hemoglobina, acelerar reações químicas, como as enzimas, ou dar resistência aos tecidos, como o colagénio.</p>',
  tenta:[['tradutor','Traduz um gene codão a codão'],['percurso','Vê o ribossoma a trabalhar, em 3D']]},
 {id:'mutacoes',t:'Mutações e variantes',k:'Quando uma letra muda',vis:'mut',num:['60 a 70','variantes novas com que cada pessoa nasce'],rev:false,
  min:'<p>Uma variante é uma diferença na sequência de ADN. Algumas trocam uma só letra; outras acrescentam, apagam ou repetem pedaços. A maioria não tem efeito visível. Algumas mudam uma proteína e podem causar doença, e umas poucas trazem vantagens. Cada pessoa nasce com cerca de 60 a 70 variantes novas que os pais não tinham.</p>',
  mais:'<h3>Tipos de alteração</h3><ul><li><b>Silenciosa.</b> A letra muda, mas o codão continua a dar o mesmo aminoácido.</li><li><b>Troca de aminoácido.</b> O efeito depende de qual muda e onde. Trocar um ácido glutâmico por uma valina na hemoglobina causa a anemia de células falciformes.</li><li><b>Paragem prematura.</b> Aparece um codão de paragem antes do tempo e a proteína fica incompleta.</li><li><b>Deslocamento da grelha.</b> Inserir ou apagar uma ou duas letras desloca a grelha de leitura e muda todos os codões seguintes.</li><li><b>Expansão de repetições.</b> Um pequeno troço repete-se vezes demais, como na doença de Huntington.</li><li><b>Alterações cromossómicas.</b> Ganhos ou perdas de pedaços grandes ou de cromossomas inteiros.</li></ul><h3>Herdadas ou adquiridas</h3><p>As variantes germinativas estão nos óvulos ou espermatozoides, passam aos filhos e ficam em todas as células deles. As variantes somáticas surgem mais tarde numa célula do corpo e só passam às células que dela descendem. A maior parte dos cancros resulta da acumulação de variantes somáticas.</p><h3>Mutação ou variante?</h3><p>Na clínica diz-se variante, porque mutação soa sempre a doença. As variantes são classificadas em cinco classes: patogénica, provavelmente patogénica, de significado incerto, provavelmente benigna e benigna.</p>',
  tenta:[['tradutor/falciforme','Faz tu a mutação da anemia falciforme'],['gene-HBB','Vê o gene HBB no mapa']]},
 {id:'hereditariedade',t:'Como se herdam os genes',k:'Padrões de hereditariedade',vis:'tree',num:['25 %','em cada gravidez, se os dois pais forem portadores de uma doença recessiva'],rev:false,
  min:'<p>De cada gene, herdas um alelo da mãe e outro do pai. Numa característica dominante, basta um alelo para ela aparecer. Numa recessiva, são precisos os dois. Os genes do cromossoma X seguem regras próprias, porque quem tem cromossomas XY só tem um X. E a maior parte das características, como a altura, depende de muitos genes e do ambiente.</p>',
  mais:'<h3>Autossómica dominante</h3><p>Uma pessoa com um alelo patogénico tem, em cada gravidez, 50 % de probabilidade de o transmitir. Exemplo: doença de Huntington.</p><h3>Autossómica recessiva</h3><p>Quem tem um alelo alterado e um funcional é portador e normalmente não tem sintomas. Se os dois pais forem portadores, em cada gravidez há 25 % de probabilidade de o filho herdar os dois alelos alterados, 50 % de ser portador e 25 % de não herdar nenhum. Exemplo: fibrose quística.</p><h3>Ligada ao X</h3><p>Uma mulher portadora de uma variante recessiva no X tem, em cada gravidez, 50 % de probabilidade de a transmitir. Os rapazes que a herdam manifestam a doença, porque não têm outro X; as raparigas que a herdam ficam, em regra, portadoras. Exemplo: distrofia muscular de Duchenne.</p><h3>Probabilidade não é contagem</h3><p>25 % não quer dizer que um em cada quatro irmãos vai ser afetado. Cada gravidez é um sorteio independente, como lançar uma moeda: numa família podem nascer vários filhos afetados ou nenhum.</p><h3>Quando as regras simples não chegam</h3><p>Nem todas as pessoas com uma variante patogénica manifestam a doença (penetrância incompleta), e a mesma variante pode dar sintomas leves numa pessoa e graves noutra (expressividade variável). Nas características multifatoriais, como a altura ou o risco de diabetes tipo 2, contam muitos genes e o ambiente.</p>',
  tenta:[['gene-CFTR','Vê o gene da fibrose quística'],['etica/cancro','Mito ou facto: ter a variante é ter a doença?']]}
],

/* ---------- Quiz da página inicial ---------- */
QUIZ: [
 {q:'Partilhas 60 % do teu ADN com uma banana?',o:['Sim, 60 % do ADN é igual','Não: cerca de 60 % dos nossos genes têm um equivalente na banana','Não: não temos nada em comum'],a:1,rev:false,
  e:'A comparação é feita gene a gene, não letra a letra. Os genes que copiam o ADN, fazem proteínas ou produzem energia vêm de um antepassado comum com mais de mil milhões de anos. Têm parentes reconhecíveis na banana, mas as sequências são bem diferentes.'},
 {q:'Quanto do teu ADN é igual ao de qualquer outra pessoa?',o:['Cerca de 50 %','Cerca de 90 %','Cerca de 99,9 %'],a:2,rev:false,
  e:'Dois genomas humanos diferem em cerca de 4 a 5 milhões de posições, num total de 3,1 mil milhões de letras. Parece pouco, mas chega para te tornar único.'},
 {q:'Existe um gene da inteligência?',o:['Sim, já foi identificado','Não: há milhares de variantes com efeitos minúsculos, e o ambiente conta muito','Não: a inteligência não tem nada a ver com genes'],a:1,rev:false,
  e:'A inteligência é em parte hereditária, mas os estudos encontraram centenas de regiões do genoma associadas, cada uma com um efeito muito pequeno. Educação, saúde e contexto pesam muito. Predisposição não é destino.'}
],

/* ---------- Mito ou Facto? ---------- */
/* v: 'mito' | 'facto' | 'quase'. Respostas certas: mito → Mito; facto → Facto; quase → qualquer uma vale meio ponto. */
MITOS: [
 {id:'banana',s:'Partilhamos 60 % do nosso ADN com as bananas.',v:'mito',rev:false,
  a:'Cerca de 60 % dos nossos genes têm um equivalente reconhecível na banana: são genes muito antigos, para funções básicas da célula. Mas isso não quer dizer que 60 % das letras sejam iguais. Comparado letra a letra, o ADN da banana e o nosso são muito diferentes.',src:'Comparação gene a gene divulgada pelo NHGRI (fonte a confirmar)',u:''},
 {id:'inteligencia',s:'Existe um gene da inteligência.',v:'mito',rev:false,
  a:'Um dos maiores estudos, com cerca de 270 000 pessoas, encontrou 205 regiões do genoma associadas à inteligência, e cada uma explica uma fração minúscula das diferenças. O ambiente tem um peso enorme.',src:'Savage et al., Nature Genetics 2018',u:'https://doi.org/10.1038/s41588-018-0152-6'},
 {id:'ancestralidade',s:'Um teste de ancestralidade comprado online diz-te tudo sobre a tua saúde.',v:'mito',rev:false,
  a:'Estes testes leem só algumas centenas de milhares de posições escolhidas, de um total de mais de 3 mil milhões. Por exemplo, um relatório conhecido sobre os genes BRCA1 e BRCA2 procurava apenas 3 variantes, entre milhares conhecidas. Um resultado “negativo” não exclui risco, e um positivo precisa de ser confirmado num laboratório clínico.',src:'FDA, autorização do relatório BRCA de um teste direto ao consumidor (2018)',u:''},
 {id:'cancro',s:'Se tens uma variante patogénica num gene de cancro, vais ter cancro.',v:'mito',rev:false,
  a:'Aumenta o risco, mas não é uma certeza. Nas mulheres com variantes patogénicas no BRCA1, o risco de cancro da mama até aos 80 anos ronda os 72 %; no BRCA2, os 69 %. É muito acima da média, mas não é 100 %: chama-se penetrância incompleta. E há vigilância e prevenção que mudam o percurso.',src:'Kuchenbaecker et al., JAMA 2017',u:'https://doi.org/10.1001/jama.2017.7112',g:'BRCA1'},
 {id:'cebola',s:'O genoma de uma cebola é maior do que o teu.',v:'facto',rev:false,
  a:'O genoma da cebola tem cerca de 16 mil milhões de pares de bases, mais de cinco vezes o nosso. O tamanho do genoma não mede a complexidade de um organismo: grande parte do ADN da cebola são sequências repetidas.',src:'Finkers et al., G3 Genes|Genomes|Genetics 2021',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC8496297/'},
 {id:'epigenetica',s:'O ambiente pode mudar a forma como os teus genes são usados.',v:'facto',rev:false,
  a:'É o campo da epigenética. A sequência de letras não muda, mas marcas químicas no ADN e nas histonas ligam ou desligam genes. Os gémeos idênticos nascem com marcas muito parecidas, e as diferenças aumentam com a idade e com estilos de vida diferentes.',src:'Fraga et al., PNAS 2005',u:'https://doi.org/10.1073/pnas.0500398102'},
 {id:'gemeos',s:'Os gémeos idênticos têm exatamente o mesmo ADN.',v:'quase',rev:false,
  a:'Quase. Vêm do mesmo óvulo fecundado, mas cada divisão celular pode introduzir variantes novas. Um estudo na Islândia encontrou, em média, 5,2 diferenças surgidas logo no início do desenvolvimento entre gémeos idênticos.',src:'Jónsson et al., Nature Genetics 2021',u:'https://doi.org/10.1038/s41588-020-00755-1'},
 {id:'codificante',s:'A maior parte do nosso ADN não serve para fazer proteínas.',v:'facto',rev:false,
  a:'Só cerca de 1 a 2 % do genoma codifica proteínas. Mas “não codificante” não quer dizer inútil: inclui regiões que controlam quando e onde os genes são usados, genes de ARN e estruturas importantes dos cromossomas.',src:'International Human Genome Sequencing Consortium, Nature 2001',u:'https://doi.org/10.1038/35057062'},
 {id:'dominantes',s:'Os alelos dominantes são os mais frequentes na população.',v:'mito',rev:false,
  a:'Dominante descreve como um alelo se manifesta, não quantas pessoas o têm. A polidactilia (dedos a mais) pode ser dominante e é rara. O grupo sanguíneo O, que resulta de dois alelos recessivos, é dos mais frequentes em muitas populações.',src:'Conceito de base de genética',u:'',g:'ABO'},
 {id:'mutacoes',s:'As mutações são sempre más.',v:'mito',rev:false,
  a:'A maioria não tem efeito e algumas são vantajosas. Uma variante perto do gene LCT mantém a lactase ativa nos adultos e espalhou-se em populações que criavam gado: é um exemplo de evolução humana nos últimos milhares de anos.',src:'Conceito de base; exemplo da persistência da lactase',u:'',g:'LCT'},
 {id:'avos',s:'Herdaste exatamente 25 % do ADN de cada avô e avó.',v:'mito',rev:false,
  a:'De cada progenitor herdas cerca de metade. Mas, quando os óvulos e os espermatozoides se formam, os cromossomas dos avós misturam-se de forma aleatória. Em média herdas 25 % de cada avô ou avó, mas o valor real varia de pessoa para pessoa.',src:'Conceito de base (recombinação na meiose)',u:''},
 {id:'crispr',s:'A edição genética com CRISPR já é usada para tratar doentes.',v:'facto',rev:false,
  a:'Em 2023 foi aprovado no Reino Unido e nos EUA, e em 2024 na União Europeia, o primeiro tratamento com CRISPR, para a anemia de células falciformes e a beta-talassemia. As células estaminais do próprio doente são editadas fora do corpo e depois devolvidas. A edição não passa aos filhos.',src:'EMA, Casgevy (2024)',u:'',g:'HBB'}
],

/* ---------- Ligações dos genes do mapa aos pilares ---------- */
GENE_LINKS: {
 HBB:[['tradutor/falciforme','Faz a mutação falciforme no tradutor de ADN'],['basico/mutacoes','O Básico: mutações e variantes']],
 CFTR:[['basico/hereditariedade','O Básico: herança autossómica recessiva']],
 HTT:[['basico/hereditariedade','O Básico: herança autossómica dominante'],['basico/mutacoes','O Básico: expansões de repetições']],
 FMR1:[['basico/mutacoes','O Básico: expansões de repetições']],
 DMD:[['basico/hereditariedade','O Básico: herança ligada ao X'],['basico/genes','O Básico: o maior gene humano']],
 BRCA1:[['etica/cancro','Mito ou facto: ter a variante é ter cancro?']],
 BRCA2:[['etica/cancro','Mito ou facto: ter a variante é ter cancro?']],
 TP53:[['basico/mutacoes','O Básico: variantes germinativas e somáticas']],
 APOE:[['vida-real','Genética na vida real: risco não é destino']],
 LCT:[['etica/mutacoes','Mito ou facto: as mutações são sempre más?']],
 MCM6:[['etica/mutacoes','Mito ou facto: as mutações são sempre más?']],
 ABO:[['etica/dominantes','Mito ou facto: os alelos dominantes são os mais frequentes?']],
 SRY:[['basico/cromossomas','O Básico: cromossomas sexuais']],
 OCA2:[['basico/hereditariedade','O Básico: quando as regras simples não chegam']],
 HERC2:[['basico/hereditariedade','O Básico: quando as regras simples não chegam']],
 MC1R:[['basico/hereditariedade','O Básico: quando as regras simples não chegam']]
},

/* ---------- Tradutor de ADN ---------- */
/* Sequência codificante do HBB (NM_000518, c.1 a c.444, do ATG ao codão de paragem). */
HBB:'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAGGCTGCTGGTGGTCTACCCTTGGACCCAGAGGTTCTTTGAGTCCTTTGGGGATCTGTCCACTCCTGATGCTGTTATGGGCAACCCTAAGGTGAAGGCTCATGGCAAGAAAGTGCTCGGTGCCTTTAGTGATGGCCTGGCTCACCTGGACAACCTCAAGGGCACCTTTGCCACACTGAGTGAGCTGCACTGTGACAAGCTGCACGTGGATCCTGAGAACTTCAGGCTCCTGGGCAACGTGCTGGTCTGTGTGCTGGCCCATCACTTTGGCAAAGAATTCACCCCACCAGTGCAGGCTGCCTATCAGAAAGTGGTGGCTGGTGTGGCTAATGCCCTGGCCCACAAGTATCACTAA',
/* Cenários: i = posição (0 = c.1); op: s (substituir), d (apagar). */
CENARIOS: [
 {id:'falciforme',t:'Anemia falciforme',i:19,op:'s',b:'T',d:'c.20A>T troca o ácido glutâmico da posição 7 por valina.'},
 {id:'silenciosa',t:'Mudança silenciosa',i:20,op:'s',b:'A',d:'c.21G>A muda o codão de GAG para GAA. Os dois dão ácido glutâmico.'},
 {id:'stop',t:'Paragem prematura',i:51,op:'s',b:'T',d:'c.52A>T transforma o codão AAG (lisina) no codão de paragem TAG.'},
 {id:'grelha',t:'Deslocar a grelha',i:19,op:'d',d:'Apagar uma só letra (c.20) muda todos os codões a seguir.'}
],
NOTAS: { /* notas clínicas para trocas conhecidas no HBB: chave "posição:de>para" */
 '7:E>V':'É exatamente a variante que causa a anemia de células falciformes (HBB c.20A>T, p.Glu7Val; na numeração antiga, Glu6Val). Com os dois alelos assim, a hemoglobina forma fibras quando há pouco oxigénio e os glóbulos vermelhos ganham forma de foice.',
 '7:E>K':'Esta troca (p.Glu7Lys) dá a hemoglobina C, outra variante conhecida do HBB.',
 '18:K>*':'Esta variante (p.Lys18Ter; codão 17 na numeração antiga) é uma causa conhecida de beta-talassemia: sem cadeia beta suficiente, há pouca hemoglobina.'
},

/* ---------- Pilares em preparação ---------- */
VIDA_BREVE: [
 ['Risco não é destino','Ter uma variante associada a uma doença muda probabilidades, não escreve o futuro. O APOE ε4, por exemplo, aumenta o risco de Alzheimer, mas muitas pessoas com ε4 nunca a desenvolvem.',true],
 ['Características multifatoriais','Altura, cor da pele, risco de diabetes: muitos genes, cada um com um pequeno efeito, mais o ambiente.',false],
 ['Doenças raras','Cada uma é rara, mas juntas afetam milhões de pessoas. Como se chega a um diagnóstico?',false],
 ['Epigenética','Como o ambiente e o tempo deixam marcas na forma como os genes são usados.',false]
],
DEBATES: [
 'Deveríamos editar embriões para prevenir doenças?',
 'Quem deve ter acesso ao teu ADN: a tua família, o teu seguro, a polícia?',
 'Testes genéticos comprados online: informação útil ou risco?',
 'Se um teste mostra um risco alto, tens o dever de contar à tua família?'
],
CARREIRAS: [
 ['Aconselhamento genético','Explica a famílias o que um resultado genético quer dizer e ajuda-as a decidir.'],
 ['Genética médica','Médicos especialistas que diagnosticam e acompanham doenças genéticas.'],
 ['Investigação','Descobrir como os genes funcionam e porque é que às vezes falham.'],
 ['Bioinformática','Programar para ler milhões de letras de ADN e encontrar o que importa.'],
 ['Laboratório de genética','Fazer e validar os testes genéticos usados na clínica.'],
 ['Ensino e comunicação','Explicar genética nas escolas, nos media e nas redes sociais.']
]
};
