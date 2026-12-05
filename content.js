// better-yt-studio: só mexe no que já está na página. Nenhuma requisição.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ---------- Sidebar: Vídeos / Shorts / Outros conteúdos ----------

const ICONES = {
  upload: 'M4 5h16a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V7a2 2 0 012-2Zm0 2v10h16V7H4Zm6 2 5 3-5 3V9Z',
  short: 'M8 2h8a3 3 0 013 3v14a3 3 0 01-3 3H8a3 3 0 01-3-3V5a3 3 0 013-3Zm0 2a1 1 0 00-1 1v14a1 1 0 001 1h8a1 1 0 001-1V5a1 1 0 00-1-1H8Zm2 5 5 3-5 3V9Z',
};

const linkConteudo = () => $('ytcp-navigation-drawer a.menu-item-link[href$="/videos/upload"]:not([data-bys])');

function esperar(sel, fn, tentativas = 50) {
  const el = $(sel);
  if (el && el.offsetParent) return fn(el);
  if (tentativas) setTimeout(() => esperar(sel, fn, tentativas - 1), 100);
}

function ir(tipo) {
  const aba = tipo === 'short' ? '#video-list-shorts-tab' : '#video-list-uploads-tab';
  if ($(aba)?.offsetParent) return $(aba).click();
  linkConteudo().click(); // navegação interna do Studio, sem recarregar
  if (tipo === 'short') esperar(aba, (el) => el.click());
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
  const a = el('a', { class: 'menu-item-link bys-item', role: 'menuitem', 'data-bys': tipo, href: `${base}/videos/${tipo}` },
    el('div', { class: 'bys-item-box' },
      el('svg', { viewBox: '0 0 24 24', width: 24, height: 24, fill: 'currentColor', 'aria-hidden': 'true' }, el('path', { d: ICONES[tipo] })),
      el('span', { class: 'nav-item-text' }, nome)));
  a.addEventListener('click', (e) => { e.preventDefault(); ir(tipo); });
  return el('li', { role: 'presentation' }, a);
}

function sidebar() {
  const orig = linkConteudo();
  if (!orig) return;
  if (!$('[data-bys]')) {
    const base = orig.getAttribute('href').replace(/\/videos\/upload$/, '');
    const li = orig.closest('li');
    li.before(criarItem(base, 'upload', 'Vídeos'), criarItem(base, 'short', 'Shorts'));
  }
  const txt = $('.nav-item-text', orig);
  if (txt && txt.textContent !== 'Outros conteúdos') txt.textContent = 'Outros conteúdos';

  const aba = location.pathname.match(/\/videos\/(upload|short)/)?.[1];
  $$('[data-bys]').forEach((a) => a.classList.toggle('bys-ativo', a.dataset.bys === aba));
  orig.classList.toggle('bys-apagado', !!aba);
}

// ---------- Insights (canal e vídeo) ----------
// Os cards não têm id estável, então marco pelo título e o CSS faz o layout.
// shortcut: títulos em português; se o Studio estiver em outro idioma os cards só ficam no lugar original.

const CARDS = [
  ['Visualizações em 48 horas', 'h48'],
  ['Visualizações em 60 minutos', 'h60'],
  ['Como os espectadores encontraram…', 'fontes'], // … = começa com ("este Shorts" / "este vídeo")
  ['Assistidos agora mesmo', 'agora'],
  ['Total de inscritos', 'total'],
  ['Tempo de exibição…', 'tempo'], // "(horas)"
  ['Inscritos', 'insc'],
  ['Visualizações', 'views'],
];
const titulo = (e) => (e.innerText || '').trim().split('\n')[0].trim();
const chaveDoCard = (t) => CARDS.find(([p]) => (p.endsWith('…') ? t.startsWith(p.slice(0, -1)) : t === p))?.[1];

function insights() {
  const p = location.pathname;
  // só a Visão geral; as outras abas dos Insights ficam como estão
  const pagina = !p.endsWith('/analytics/hub_overview') ? '' : p.startsWith('/video/') ? 'insights-video' : 'insights-canal';
  if (document.documentElement.dataset.bysPagina !== pagina) document.documentElement.dataset.bysPagina = pagina;
  if (!pagina) return;

  // "outra" é revista porque o texto "Gerado por IA" pode chegar depois do título
  for (const s of $$('ytcp-section-list-renderer ytcp-item-section-renderer:is(:not([data-bys-sec]), [data-bys-sec=outra])')) {
    const t = titulo(s);
    if ((s.innerText || '').includes('Gerado por IA')) s.dataset.bysSec = 'ia'; // relatório do Gemini
    else if (t.startsWith('Principais métricas')) s.dataset.bysSec = 'metricas';
    else if (t.startsWith('Engajamento')) s.dataset.bysSec = 'engaj';
    else if (t) s.dataset.bysSec = 'outra';
  }
  const topo = $('[data-bys-sec=metricas] ul.ytcpAdaptiveCardGridViewModelHost');
  if (!topo) return;
  topo.classList.add('bys-topo');
  for (const li of $$('li:not([data-bys-card])', topo)) {
    if (!li.querySelector(':scope > yt-card-view-model, :scope > yt-suspense-view-model')) continue;
    const k = chaveDoCard(titulo(li));
    if (k) li.dataset.bysCard = k;
  }
}

// ---------- Loop ----------
// shortcut: checa a página a cada 400 ms em vez de ouvir a navegação interna do Studio; trocar se pesar.
setInterval(() => {
  sidebar();
  insights();
}, 400);
