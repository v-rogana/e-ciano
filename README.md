# e-ciano

Um céu pra guardar o que a gente ama. Dois barquinhos num céu escuro, indo atrás das estrelas; cada constelação é uma coisa que a gente ama, cada estrela é uma memória.

Site estático (HTML, CSS e JS puros, sem build). Funciona no GitHub Pages do jeito que está.

## Como mexer

Quase tudo fica em **`dados/memorias.js`**. O topo do arquivo explica cada campo.

- **Acender uma estrela** (algo que aconteceu): troque `acesa: false` por `acesa: true` e coloque a `data: "2026-12-10"`.
- **Nova memória**: copie uma estrela inteira, troque o `id`, o `titulo` e a posição (`x` de -300 a 300, `y` de -210 a 210; `y` negativo sobe). Depois ligue a estrela a outra em `ligacoes`.
- **Nova noite de slides**: dentro de "Noites de Slides", crie uma estrela com `quem: "Ciano"` (ou "Victor") e `links: [{ texto: "slides", url: "https://..." }]`.
- **Fotos**: coloque o arquivo na pasta `fotos/` (de preferência .jpg com até ~1600 px no lado maior) e liste na estrela:
  `fotos: [{ src: "fotos/its-us-1.jpg", legenda: "a primeira do rolo" }]`
- **Nova constelação**: copie um bloco inteiro de constelação. A ordem no arquivo é a ordem no céu.

Pra ver no computador antes de publicar:

```
python -m http.server 8000
```

e abra http://localhost:8000.

Depois de publicar uma mudança, aumente o número `?v=` nas três linhas do `index.html`
(`estilo.css?v=4` → `?v=5`, e o mesmo nos dois scripts). Sem isso o navegador pode
continuar mostrando a versão antiga por um tempo.

Cada estrela tem endereço próprio: `.../#noites-de-slides/terror` abre direto nela.

## Privacidade

O repositório é público, então tudo que estiver aqui (textos e fotos) fica visível pra quem achar o link. O site pede pros buscadores não indexarem (`noindex`), mas isso não é cadeado. Só suba foto que vocês dois toparam mostrar.

## Domínio eciano.com.br

Quando quiser ligar o domínio (no painel do registro.br, em *DNS → Configurar endereçamento*):

| Tipo  | Nome | Valor |
|-------|------|-------|
| A     | (vazio) | 185.199.108.153 |
| A     | (vazio) | 185.199.109.153 |
| A     | (vazio) | 185.199.110.153 |
| A     | (vazio) | 185.199.111.153 |
| CNAME | www  | v-rogana.github.io |

Depois, em *Settings → Pages* do repositório, coloque `eciano.com.br` em *Custom domain* e marque *Enforce HTTPS* quando liberar.
