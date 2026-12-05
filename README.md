# better-yt-studio

Extensão pro Chrome que arruma o layout do YouTube Studio.

Me irritava abrir o painel do canal num monitor grande e ver tudo espremido em duas colunas na esquerda, com metade da tela vazia. Então fiz isso aqui.

Por enquanto só mexe no **Painel do canal**:

- os cards ocupam a largura toda da tela (no meu monitor cabem 4 lado a lado)
- a ordem fica: estatísticas, último short, vídeos publicados, comentários, e o resto vai pro fim

É só CSS. Não tem JavaScript, não faz nenhuma requisição e não lê nenhum dado seu. Dá pra conferir: são dois arquivos.

## Instalar

1. Baixa o repo (Code > Download ZIP, ou `git clone`)
2. Abre `chrome://extensions`
3. Liga o **Modo do desenvolvedor** no canto
4. **Carregar sem compactação** e escolhe a pasta

Pra mudar alguma coisa é só editar o `studio.css` e clicar no ↻ da extensão.

## Se quebrar

O YouTube muda o Studio de vez em quando. A ordem dos cards depende do atributo `test-id` deles. Se renomearem, o card só vai pro fim da lista, nada some. Abre uma issue que eu arrumo.

## Próximos

Quero mexer na página de Conteúdo e nos Insights também. Ideia ou PR é bem-vindo.

---

Não tem nenhuma ligação com o YouTube ou o Google.
