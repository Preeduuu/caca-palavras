# Caça-palavras

Jogo de caça-palavras com cara de revistinha de banca. Dá para jogar sozinho, fazer o desafio do dia ou abrir uma sala com amigos.

É HTML, CSS e JavaScript puros: não precisa instalar nem compilar nada.

## Rodar no computador

Abrir o `index.html` com dois cliques não funciona, porque o navegador bloqueia módulos fora de um servidor. Com o [Node](https://nodejs.org) instalado, rode nesta pasta:

```
npx serve
```

e abra o endereço que aparecer. A extensão Live Server do VS Code também serve.

## Testar

```
npm test
```

Precisa do Node 21 ou mais novo e não instala nada. Os testes conferem as grades de todos os temas, o arraste, a nota, os recordes, o placar e se nenhum arquivo ficou esquecido. Rode sempre antes de publicar.

Eles não abrem o navegador. O visual e a conexão das salas precisam ser conferidos jogando: abra uma janela normal e uma anônima para testar uma sala.

## Onde fica cada coisa

| Arquivo | O que faz |
| --- | --- |
| `index.html` | todas as telas e janelas do jogo |
| `css/base.css` | cores, letras, botões e janelas |
| `css/telas.css` | início, amigos, sala e resultado |
| `css/partida.css` | a grade e a revista aberta no computador |
| `css/paginas.css` | páginas de texto (como jogar, privacidade, contato) |
| `js/app.js` | ponto de partida: junta as peças e liga os botões |
| `js/palavras.js` | temas e palavras |
| `js/gerador.js` | monta a grade e define os níveis |
| `js/partida.js` | jogo em andamento: relógio, acertos, dica |
| `js/gesto.js` | dedo, mouse e teclado |
| `js/fim.js`, `js/imagem.js` | resultado, compartilhar e a imagem |
| `js/progresso.js` | nota, recordes e carimbos |
| `js/estado.js` | o que fica salvo no aparelho |
| `js/visuais.js`, `js/cenas.js` | cores e desenhos das capas |
| `js/online.js` | a sala: entrar, sair e jogar rodadas |
| `js/mensagens.js` | o que viaja entre os aparelhos, e a conferência do que chega |
| `js/placar.js` | quem está na frente |
| `js/rede.js` | conexão com o Firebase |
| `js/anuncios.js` | anúncios, desligados até preencher `anuncios-config.js` |
| `sw.js` | faz o jogo abrir sem internet |

`inicio.js`, `tutorial.js`, `titulo.js`, `confete.js`, `som.js`, `ui.js` e `util.js` cuidam do que o nome diz.

## Mudanças comuns

**Criar um tema:** em `js/palavras.js`, copie um bloco, troque o nome e ponha pelo menos 40 palavras, com umas 20 de até 7 letras. Use `_` no lugar do espaço.

**Criar uma capa:** adicione as cores em `js/visuais.js` e o desenho em `js/cenas.js`, com o mesmo nome nos dois.

**Criar um arquivo em `js/`:** inclua o nome na lista do `sw.js` e aumente o número da versão ali.

**Trocar o Firebase:**

1. No projeto novo, ative o login **Anônimo** e crie um **Realtime Database** em modo bloqueado.
2. Publique no banco as regras de `regras-firebase.json`. Sem elas, as salas não funcionam ou ficam abertas demais.
3. Cole os dados do projeto em `firebase-config.js`. A chave que aparece ali é pública; quem protege o banco são as regras.

**Trocar o domínio:** atualize o endereço da imagem em `index.html` (`og:image`), o `site` em `js/anuncios-config.js` e o texto de `privacidade.html`.

## Publicar

Envie os arquivos para o servidor. `README.md`, `package.json`, `regras-firebase.json` e a pasta `testes` não precisam ir.
