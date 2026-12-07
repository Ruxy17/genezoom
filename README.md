# GeneZoom

Plataforma educativa em português para explorar o genoma humano: do cromossoma ao gene.

Site estático publicado com GitHub Pages em https://genezoom.org

- `index.html` — aplicação: página inicial com quiz, 5 pilares (O Básico, Vida Real, Laboratório, Ética e Mitos, Carreiras), mapa contínuo, genoma circular, percurso "Do ADN à proteína"
- `js/conteudo.js` — todos os textos dos pilares (Básico, glossário, quiz, Mito ou Facto, tradutor). Rascunhos: `rev:false` mostra o selo "Rascunho"; mudar para `rev:true` depois de revisto
- `js/pilares.js`, `css/pilares.css` — páginas dos pilares, glossário com tooltips, tradutor de ADN, Mito ou Facto
- `data/genes.tsv`, `data/meta.json` — dados gerados por `scripts/build.py` (GRCh38, Ensembl 110, GTEx v8, ClinVar, WikiPathways)
