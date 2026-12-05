// node teste-titulos.js — confere se os títulos dos cards dos Insights caem no lugar certo
const fs = require('fs');
const assert = require('assert');
const src = fs.readFileSync(__dirname + '/content.js', 'utf8');
const CARDS = eval(src.match(/const CARDS = (\[[\s\S]*?\]);/)[1]);
const chaveDoCard = eval(src.match(/const chaveDoCard = (.*);/)[1]);

for (const [titulo, esperado] of [
  ['Visualizações', 'views'],
  ['Visualizações em 48 horas', 'h48'],
  ['Visualizações em 60 minutos', 'h60'],
  ['Como os espectadores encontraram este Shorts', 'fontes'],
  ['Como os espectadores encontram seu conteúdo', 'fontes'],
  ['Conteúdo principal', 'principal'],
  ['Desempenho recente do vídeo', 'recente'],
  ['Tempo de exibição (horas)', 'tempo'],
  ['Inscritos', 'insc'],
  ['Total de inscritos', 'total'],
  ['Assistidos agora mesmo', 'agora'],
  ['Visualizações intencionais', 'intenc'],
  ['Duração média da visualização', 'dur'],
  ['Compartilhamentos', 'shares'],
  ['Retenção de público', 'ret'],
  ['Engajamento dos espectadores', 'espect'],
  ['Marcações Gostei', 'gostei'],
  ['Inscritos recentes', undefined],
]) assert.equal(chaveDoCard(titulo), esperado, titulo);
console.log('ok');
