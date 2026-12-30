# better-yt-studio

Extensão pro Chrome que arruma o layout do YouTube Studio.

Me irritava abrir o painel do canal num monitor grande e ver tudo espremido em duas colunas na esquerda, com metade da tela vazia. Comecei arrumando isso e fui mexendo no resto.

O que muda:

- **Painel**: os cards usam a largura toda (no meu monitor cabem 4 lado a lado), em ordem: estatísticas, último short, vídeos publicados com os comentários embaixo, inscritos recentes
- **Menu lateral**: Vídeos e Shorts no lugar de Conteúdo, sem precisar entrar e trocar de aba. Lives, posts e playlists continuam nas abas da página de Vídeos. Nos canais que já estão na interface nova do Studio (Conteúdo com miniaturas grandes), o Conteúdo fica e os dois entram embaixo dele
- **Título da aba**: começa com as iniciais do canal ("NNB · Painel do canal"), pra saber qual é qual com vários abertos
- **Conteúdo**: a coluna de avisos ficou estreita, a de visibilidade virou só o ícone e a data não corta mais
- **Ganhos**: o quanto falta pra monetizar (inscritos, horas, views de Shorts) fica no topo, os dois níveis lado a lado
- **Insights do canal**: sem o resumo de IA. Total de inscritos, inscritos do período e tempo de exibição sobem pro lado do título (só em tela com 1400px ou mais), views de 48h embaixo do gráfico, e na direita assistidos agora, conteúdo principal e desempenho do último vídeo
- **Troca de canal**: os seus canais viram avatares do lado do Criar, um clique troca. Na primeira vez aparece um botão "Mostrar meus canais aqui" que abre o menu Mudar de conta, e a lista fica guardada. Tá desligado por enquanto: pra ligar, troca `TROCA_DE_CANAL` pra `true` no começo dessa parte do `content.js`
- **Insights do vídeo**: tempo de exibição e inscritos pequenos do lado do Modo avançado. Na esquerda, visualizações e visualizações intencionais do mesmo tamanho, com views de 60 minutos e de onde vieram os espectadores do lado. Na direita, retenção, duração média, gostei e compartilhamentos lado a lado, e o engajamento dos espectadores embaixo. Intencionais, duração média e compartilhamentos só existiam na aba Engajamento

Não manda nada pra lugar nenhum, só reorganiza o que o Studio já mostra. A única coisa que ela guarda é a lista de canais (nome, @ e foto), no `localStorage` do próprio Studio, no seu navegador. Os avatares abrem o menu do Studio e clicam no canal, igual você faria. A maior parte é CSS. O `content.js` cria os dois itens do menu e marca os cards dos Insights pelo título pra o CSS saber onde colocar cada um.

A única coisa que ela carrega por conta própria: na visão geral de um vídeo, abre a aba Engajamento escondida, espera o Studio montar os cards e copia os três que faltam. Essas cópias são uma foto, então não têm tooltip e não mudam se você trocar o período ali em cima.

## Instalar

1. Baixa o repo (Code > Download ZIP, ou `git clone`)
2. Abre `chrome://extensions`
3. Liga o **Modo do desenvolvedor** no canto
4. **Carregar sem compactação** e escolhe a pasta

Pra mudar alguma coisa é só editar o `studio.css` ou o `content.js` e clicar no ↻ da extensão.

## Se quebrar

O YouTube muda o Studio de vez em quando. O que pode acontecer:

- Painel: a ordem depende do `test-id` dos cards. Se renomearem, o card vai pro fim, nada some
- Insights: os cards são achados pelo título em português. Com o Studio em outro idioma eles só ficam no lugar original
- Insights: o Studio está testando uma interface nova (título e abas viram botões grandes). Funciona nas duas, mas se mudarem de novo é aqui que quebra

Abre uma issue que eu arrumo. Se mexer nos títulos, roda `node teste-titulos.js`.

---

Não tem nenhuma ligação com o YouTube ou o Google.
