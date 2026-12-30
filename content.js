// better-yt-studio: só mexe no que já está na página. A única exceção é a aba Engajamento escondida (ver mais abaixo).
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ---------- Sidebar: Vídeos e Shorts no lugar de Conteúdo ----------
// Interface antiga: Conteúdo abre direto a tabela (/videos/upload), então ele some e os dois entram no lugar.
// Interface nova (o YouTube está liberando canal por canal): Conteúdo abre a galeria (/content), que é boa,
// então ele fica e os dois entram embaixo.

const ICONES = {
  upload: 'M4 5h16a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V7a2 2 0 012-2Zm0 2v10h16V7H4Zm6 2 5 3-5 3V9Z',
  short: 'M8 2h8a3 3 0 013 3v14a3 3 0 01-3 3H8a3 3 0 01-3-3V5a3 3 0 013-3Zm0 2a1 1 0 00-1 1v14a1 1 0 001 1h8a1 1 0 001-1V5a1 1 0 00-1-1H8Zm2 5 5 3-5 3V9Z',
};

// o "li" deixa de fora o botão de voltar do menu de um vídeo, que também aponta pra /content quando a página abre direto
const linkConteudo = () => $('ytcp-navigation-drawer li a.menu-item-link:is([href$="/videos/upload"], [href$="/content"]):not([data-bys])');

function esperar(sel, fn, tentativas = 50) {
  const el = typeof sel === 'function' ? sel() : $(sel);
  if (el && el.offsetParent) return fn(el);
  if (tentativas) setTimeout(() => esperar(sel, fn, tentativas - 1), 100);
}

function ir(tipo) {
  // abas da tabela: as da interface antiga e os chips da nova
  const aba = tipo === 'short' ? '#video-list-shorts-tab, ytcp-chip#chip-short' : '#video-list-uploads-tab, ytcp-chip#chip-upload';
  if ($(aba)?.offsetParent) return $(aba).click();
  const link = linkConteudo();
  link.click(); // navegação interna do Studio, sem recarregar
  if (link.getAttribute('href').endsWith('/content')) {
    // na galeria, os botões Vídeos e Shorts do topo levam pra tabela
    const nome = tipo === 'short' ? 'Shorts' : 'Vídeos';
    esperar(() => $$('chip-view-model button').find((b) => b.offsetParent && b.innerText.trim() === nome), (el) => el.click());
  } else if (tipo === 'short') esperar(aba, (el) => el.click());
}

// o Studio exige Trusted Types, então nada de innerHTML: monta elemento por elemento
function el(tag, attrs = {}, ...filhos) {
  const svg = tag === 'svg' || tag === 'path';
  const e = svg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.append(...filhos);
  return e;
}

function criarItem(base, tipo, nome) {
  const a = el('a', { class: 'menu-item-link bys-item', role: 'menuitem', 'data-bys': tipo, href: `${base}/videos/${tipo}`, title: nome, 'aria-label': nome },
    el('div', { class: 'bys-item-box' },
      el('svg', { viewBox: '0 0 24 24', width: 24, height: 24, fill: 'currentColor', 'aria-hidden': 'true' }, el('path', { d: ICONES[tipo] })),
      el('span', { class: 'nav-item-text' }, nome)));
  a.addEventListener('click', (e) => { e.preventDefault(); ir(tipo); });
  return el('li', { role: 'presentation' }, a);
}

function sidebar() {
  const orig = linkConteudo();
  const meus = $$('[data-bys]').map((a) => a.closest('li'));
  // o Studio reaproveita os <li> quando troca de menu (ex.: menu de um vídeo), então nada de marcar os dele:
  // o Conteúdo original some só pelo CSS, e os nossos itens saem quando o menu não tem Conteúdo
  if (!orig) return meus.forEach((li) => li.remove());

  const li = orig.closest('li');
  const nova = orig.getAttribute('href').endsWith('/content');
  if (meus.length !== 2) {
    const base = orig.getAttribute('href').replace(/\/(videos\/upload|content)$/, '');
    meus.forEach((m) => m.remove());
    meus.splice(0, meus.length, criarItem(base, 'upload', 'Vídeos'), criarItem(base, 'short', 'Shorts'));
    nova ? li.after(...meus) : li.before(...meus);
  } else if (nova ? li.nextElementSibling !== meus[0] : li.previousElementSibling !== meus[1]) {
    nova ? li.after(...meus) : li.before(...meus); // a lista foi reordenada
  }

  // Shorts na aba de Shorts; as outras abas (ao vivo, posts, playlists...) contam como Vídeos
  const p = location.pathname;
  const aba = /\/videos\/short/.test(p) ? 'short' : /\/(videos|content)\//.test(p) ? 'upload' : null;
  $$('[data-bys]').forEach((a) => a.classList.toggle('bys-ativo', a.dataset.bys === aba));
}

// ---------- Insights (canal e vídeo) ----------
// Os cards não têm id estável, então marco pelo título e o CSS faz o layout.
// shortcut: títulos em português; se o Studio estiver em outro idioma os cards só ficam no lugar original.

const CARDS = [
  ['Visualizações em 48 horas', 'h48'],
  ['Visualizações em 60 minutos', 'h60'],
  ['Como os espectadores encontra…', 'fontes'], // … = começa com ("encontram seu conteúdo", "encontraram este Shorts")
  ['Conteúdo principal', 'principal'],
  ['Desempenho recente do vídeo', 'recente'],
  ['Assistidos agora mesmo', 'agora'],
  ['Total de inscritos', 'total'],
  ['Tempo de exibição…', 'tempo'], // "(horas)"
  ['Inscritos', 'insc'],
  ['Visualizações intencionais', 'intenc'], // estes três só existem na aba Engajamento
  ['Duração média da visualização', 'dur'],
  ['Compartilhamentos', 'shares'],
  ['Retenção de público', 'ret'],
  ['Engajamento dos espectadores', 'espect'],
  ['Marcações Gostei', 'gostei'],
  ['Visualizações', 'views'],
];
const titulo = (e) => (e.innerText || '').trim().split('\n')[0].trim();
const chaveDoCard = (t) => CARDS.find(([p]) => (p.endsWith('…') ? t.startsWith(p.slice(0, -1)) : t === p))?.[1];

function insights() {
  const p = location.pathname;
  // só a Visão geral; as outras abas dos Insights ficam como estão
  const pagina = !p.endsWith('/analytics/hub_overview') ? '' : p.startsWith('/video/') ? 'insights-video' : 'insights-canal';
  if (document.documentElement.dataset.bysPagina !== pagina) document.documentElement.dataset.bysPagina = pagina;
  if (pagina !== 'insights-video') largarEngajamento();
  if (!pagina) return;

  // "outra" é revista porque o texto "Gerado por IA" pode chegar depois do título
  const secoes = $$('ytcp-section-list-renderer ytcp-item-section-renderer');
  const met = secoes.find((s) => titulo(s).startsWith('Principais métricas'));
  for (const s of secoes) {
    if (s.dataset.bysSec && s.dataset.bysSec !== 'outra') continue;
    const t = titulo(s);
    // a interface nova do Studio põe o título e as abas dentro da lista, antes das métricas, como seções sem card
    if (!s.querySelector('yt-card-view-model, yt-suspense-view-model')) {
      if (!met) continue; // ainda carregando, decide depois
      if (met.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_PRECEDING) { s.dataset.bysSec = 'cab'; continue; }
    }
    if ((s.innerText || '').includes('Gerado por IA')) s.dataset.bysSec = 'ia'; // relatório do Gemini
    else if (t.startsWith('Principais métricas')) s.dataset.bysSec = 'metricas';
    else if (t.startsWith('Engajamento')) s.dataset.bysSec = 'engaj';
    else if (t.startsWith('Conteúdo')) s.dataset.bysSec = 'conteudo';
    else if (t) s.dataset.bysSec = 'outra';
  }
  const topo = $('[data-bys-sec=metricas] ul.ytcpAdaptiveCardGridViewModelHost');
  if (topo) topo.classList.add('bys-topo');
  for (const li of $$(':is([data-bys-sec=metricas], [data-bys-sec=conteudo], [data-bys-sec=engaj]) li:not([data-bys-card])')) {
    if (!li.querySelector(':scope > yt-card-view-model, :scope > yt-suspense-view-model')) continue;
    const k = chaveDoCard(titulo(li));
    if (k) li.dataset.bysCard = k;
  }
  if (pagina === 'insights-video') engajamento(p.split('/')[2]);
}

// ---------- Cards da aba Engajamento na Visão geral do vídeo ----------
// Intencionais, duração média e compartilhamentos só existem na aba Engajamento. Abro ela escondida num iframe,
// o próprio Studio carrega os dados, e copio os cards prontos. É a única coisa que a extensão carrega por conta própria.
// shortcut: cópia estática (sem tooltip, período padrão da aba); trocar o período na Visão geral não muda essas três.
const DO_ENGAJ = ['intenc', 'dur', 'shares'];
// intencionais vai embaixo de Visualizações; duração e compartilhamentos pra coluna da direita
const DESTINO = { intenc: 'ul.bys-topo', dur: '[data-bys-sec=engaj] ul.ytcpAdaptiveCardGridViewModelHost', shares: '[data-bys-sec=engaj] ul.ytcpAdaptiveCardGridViewModelHost' };
const NOMES = { intenc: 'Visualizações intencionais', dur: 'Duração média da visualização', shares: 'Compartilhamentos' };
let copias = null; // { video, lis, pronto } — até chegar, lis são os esqueletos com a rodinha
let iframe = null; // { video, f, desde, ajustado }

// card vazio no lugar certo, com o título e uma rodinha, enquanto a aba escondida carrega
const esqueleto = (k) =>
  el('li', { 'data-bys-card': k, class: 'bys-esqueleto' },
    el('div', {}, el('span', {}, NOMES[k]), el('div', { class: 'bys-roda', role: 'progressbar', 'aria-label': `Carregando ${NOMES[k]}` })));
const repor = (li) => li.isConnected || $(DESTINO[li.dataset.bysCard])?.append(li); // o Studio refaz as listas às vezes

function largarEngajamento() {
  copias?.lis.forEach((li) => li.remove());
  iframe?.f.remove();
  copias = iframe = null;
}

function engajamento(video) {
  if (DO_ENGAJ.some((k) => !$(DESTINO[k]))) return;
  if (copias?.video !== video) {
    largarEngajamento(); // primeira vez ou trocou de vídeo
    copias = { video, lis: DO_ENGAJ.map(esqueleto) };
  }
  copias.lis.forEach(repor);
  if (copias.pronto) return;
  if (!iframe) {
    const f = el('iframe', { src: `/video/${video}/analytics/hub_engagement`, class: 'bys-iframe', tabindex: '-1', 'aria-hidden': 'true' });
    iframe = { video, f, desde: Date.now() };
    return document.body.append(f);
  }
  if (Date.now() - iframe.desde > 30000) { // desiste e tira os esqueletos
    largarEngajamento();
    copias = { video, lis: [], pronto: true };
    return;
  }

  const d = iframe.f.contentDocument;
  const achados = {};
  for (const li of d ? d.querySelectorAll('ytcp-section-list-renderer li') : []) {
    const k = li.querySelector(':scope > yt-card-view-model') && chaveDoCard(titulo(li));
    if (DO_ENGAJ.includes(k)) achados[k] = li;
  }
  if (DO_ENGAJ.some((k) => !achados[k]?.querySelector('svg.aplos-chart'))) return;

  // antes de copiar, deixo os cards do iframe do tamanho do lugar onde vão ficar, e o gráfico se redesenha
  if (!iframe.ajustado) {
    const larg = (sel) => $(sel)?.getBoundingClientRect().width;
    const direita = larg('[data-bys-sec=engaj] ul.ytcpAdaptiveCardGridViewModelHost');
    const tam = { intenc: larg('[data-bys-card=views]'), dur: direita, shares: direita && (direita - 16) / 2 };
    const forcar = (e, prop, v) => e.style.setProperty(prop, v, 'important');
    for (const k of DO_ENGAJ) if (tam[k]) forcar(achados[k], 'width', `${tam[k]}px`);
    // mesma altura de gráfico do card de Visualizações
    achados.intenc.querySelectorAll('.ytcpAplosLineChartChartContainer, ytcp-aplos-line-chart, ytcp-line-chart-view-model').forEach((e) => forcar(e, 'height', '140px'));
    // nos cards pequenos o número ocupa 210px fixos do lado do gráfico: em duração aumento pra 270,
    // e compartilhamentos (meia coluna, ao lado do gostei) fica com o gráfico embaixo do número
    const numero = achados.dur.querySelector('.ytLinearLayoutFlexDirectionRow > *');
    if (numero) forcar(numero, 'flex', '0 0 270px'); // o título cabe numa linha
    const linha = achados.shares.querySelector('.ytLinearLayoutFlexDirectionRow');
    if (linha) {
      forcar(linha, 'flex-direction', 'column');
      for (const filho of linha.children) forcar(filho, 'flex', '0 0 auto'), forcar(filho, 'width', '100%');
    }
    // gráfico baixinho pra o par gostei/compartilhamentos não empurrar o engajamento pra fora da tela
    achados.shares.querySelectorAll('.ytcpAplosLineChartChartContainer, ytcp-aplos-line-chart, ytcp-line-chart-view-model').forEach((e) => forcar(e, 'height', '40px'));
    iframe.ajustado = Date.now();
    return;
  }
  if (Date.now() - iframe.ajustado < 1000) return;

  copias.lis.forEach((li) => li.remove()); // sai o esqueleto, entra a cópia
  copias = {
    video,
    pronto: true,
    lis: DO_ENGAJ.map((k) => {
      const li = document.importNode(achados[k], true);
      li.style.removeProperty('width');
      li.dataset.bysCard = k;
      return li;
    }),
  };
  iframe.f.remove();
  iframe = null;
  copias.lis.forEach(repor);
}

// ---------- Canais ao lado do Criar ----------
// A lista de canais só existe na página depois que o menu "Mudar de conta" abre. Na primeira vez que ele abre,
// guardo nome, @ e foto no localStorage do Studio (fica no navegador, não vai pra lugar nenhum).
// Clicar num avatar abre esse mesmo menu e clica no canal, igual você faria na mão.
const TROCA_DE_CANAL = false; // desligado por enquanto; true liga de novo (a lista guardada continua lá)
const CHAVE = 'bys-canais';
const baseFoto = (url) => (url || '').split('=')[0]; // a mesma foto vem em tamanhos diferentes (=s48, =s88...)

function lerCanais() {
  try { return JSON.parse(localStorage.getItem(CHAVE)) || null; } catch { return null; }
}

function guardarCanais() {
  const itens = $$('ytd-account-item-renderer').filter((a) => a.offsetParent);
  if (!itens.length || itens.some((a) => !a.querySelector('img#img')?.src)) return; // menu fechado ou fotos carregando
  // o canal principal da conta usa no topo uma foto diferente da do menu; guardo a do topo quando ele é o atual
  const antes = lerCanais() || [];
  const atual = baseFoto($('#avatar-btn img')?.src);
  const canais = itens.map((a) => {
    const linhas = a.innerText.split('\n').map((s) => s.trim()).filter(Boolean);
    const handle = linhas.find((s) => s.startsWith('@')) || '';
    const topo = a.querySelector('#selected:not([hidden])') ? atual : antes.find((c) => c.handle === handle)?.topo;
    return { nome: linhas[0], handle, foto: a.querySelector('img#img').src, topo };
  });
  const json = JSON.stringify(canais);
  if (localStorage.getItem(CHAVE) !== json) localStorage.setItem(CHAVE, json);
}

async function esperarAte(fn) {
  for (let i = 0; i < 30; i++) {
    const r = fn();
    if (r) return r;
    await new Promise((ok) => setTimeout(ok, 100));
  }
}

// abre Conta > Mudar de conta; com handle, clica no canal (o Studio recarrega já nele)
async function menuDeContas(handle) {
  $('#avatar-btn')?.click();
  const link = await esperarAte(() => $$('ytd-compact-link-renderer').find((e) => e.offsetParent && /Mudar de conta|Switch account/.test(e.innerText)));
  if (!link) return;
  (link.querySelector('tp-yt-paper-item') || link).click();
  if (!handle) return;
  const item = await esperarAte(() => $$('ytd-account-item-renderer').find((a) => a.offsetParent && a.innerText.includes(handle)));
  (item?.querySelector('tp-yt-paper-icon-item') || item)?.click(); // se o canal sumiu da conta, o menu fica aberto
}

function canais() {
  guardarCanais();
  const criar = $('ytcp-button.ytcpAppHeaderCreateIcon');
  if (!criar) return;
  let box = $('.bys-canais');
  if (!box) criar.after((box = el('div', { class: 'bys-canais' })));
  else if (box.previousElementSibling !== criar) criar.after(box);

  const lista = lerCanais();
  const atual = baseFoto($('#avatar-btn img')?.src);
  const outros = (lista || []).filter((c) => baseFoto(c.foto) !== atual && c.topo !== atual);
  const versao = lista ? JSON.stringify(outros) : 'aviso';
  if (box.dataset.versao === versao) return;
  box.dataset.versao = versao;

  if (!lista) {
    const b = el('button', { class: 'bys-canais-aviso', type: 'button', title: 'Abre o menu "Mudar de conta" uma vez pra extensão lembrar dos seus canais' }, 'Mostrar meus canais aqui');
    b.addEventListener('click', () => menuDeContas());
    return box.replaceChildren(b);
  }
  box.replaceChildren(...outros.map((c) => {
    const b = el('button', { class: 'bys-canal', type: 'button', title: `${c.nome} ${c.handle}`, 'aria-label': `Trocar pro canal ${c.nome}` },
      el('img', { src: c.foto, alt: '', width: 32, height: 32 }));
    b.addEventListener('click', () => menuDeContas(c.handle));
    return b;
  }));
}

// ---------- Iniciais do canal no título da aba ----------
// O nome do canal não aparece nas páginas de vídeo, mas vem num script que o Studio põe em toda página que carrega.
// Trocar de canal recarrega a página, então basta achar uma vez.
const iniciais = (nome) => nome.trim().split(/\s+/).map((p) => [...p][0].toUpperCase()).join('');
const nomeDoCanal = (texto) => {
  const m = texto.match(/"channelId":"UC[\w-]+","title":("(?:[^"\\]|\\.)*")/);
  return m && JSON.parse(m[1]);
};
let prefixo = '';

function tituloDaAba() {
  if (!prefixo) {
    const nome = $$('script:not([src])').map((s) => nomeDoCanal(s.textContent)).find(Boolean);
    if (!nome) return;
    prefixo = `${iniciais(nome)} · `;
  }
  // o Studio reescreve o título a cada página
  if (document.title && !document.title.startsWith(prefixo)) document.title = prefixo + document.title;
}

// ---------- Loop ----------
// shortcut: checa a página a cada 400 ms em vez de ouvir a navegação interna do Studio; trocar se pesar.
setInterval(() => {
  tituloDaAba();
  sidebar();
  insights();
  if (TROCA_DE_CANAL) canais();
}, 400);
