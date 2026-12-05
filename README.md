# better-yt-studio

Extensão pro Chrome que arruma o layout do YouTube Studio.

Me irritava abrir o painel do canal num monitor grande e ver tudo espremido em duas colunas na esquerda, com metade da tela vazia. Comecei arrumando isso e fui mexendo no resto.

O que muda:

- **Painel**: os cards usam a largura toda (no meu monitor cabem 4 lado a lado), em ordem: estatísticas, último short, vídeos publicados com os comentários embaixo, inscritos recentes
- **Menu lateral**: Vídeos e Shorts no lugar de Conteúdo, sem precisar entrar e trocar de aba. Lives, posts e playlists continuam nas abas da página de Vídeos
- **Conteúdo**: a coluna de avisos ficou estreita, a de visibilidade virou só o ícone e a data não corta mais
- **Ganhos**: o quanto falta pra monetizar (inscritos, horas, views de Shorts) fica no topo, os dois níveis lado a lado
- **Insights do canal**: sem o resumo de IA. Total de inscritos, inscritos do período e tempo de exibição sobem pro lado do título (só em tela com 1400px ou mais), views de 48h embaixo do gráfico, e na direita assistidos agora, conteúdo principal e desempenho do último vídeo
- **Insights do vídeo**: retenção, engajamento e gostei do lado das métricas principais, sem precisar rolar

Não faz nenhuma requisição e não lê nada seu, só reorganiza o que o Studio já mostra. A maior parte é CSS. O `content.js` só cria os dois itens do menu e marca os cards dos Insights pelo título pra o CSS saber onde colocar cada um.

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

Abre uma issue que eu arrumo. Se mexer nos títulos, roda `node teste-titulos.js`.

---

Não tem nenhuma ligação com o YouTube ou o Google.
