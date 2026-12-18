#!/usr/bin/env node
// Teste de equivalência: avaliação de programa de integridade da calculadora × ferramenta da CGU.
//
// Uso:  node teste_equivalencia_pi_cgu.js Multa_PAR.html par_html.html
//   par_html.html = cópia da página https://epad.cgu.gov.br/publico/calculadora/par_html.html
//
// Confere (1) que questões preliminares, grupos, quesitos, pesos, redutores, condições e textos de
// ajuda são idênticos aos da CGU e (2) que o motor de cálculo produz exatamente os mesmos números
// (COI, MPI, APJ, 1ª/2ª etapa, resultado final, pesos redistribuídos e tetos) em dezenas de milhares
// de combinações de respostas. Se a CGU atualizar a ferramenta, este teste aponta o que mudou.
const fs = require('fs'), vm = require('vm');
if (process.argv.length < 4) { console.error('uso: node teste_equivalencia_pi_cgu.js Multa_PAR.html par_html.html'); process.exit(2); }
const html = fs.readFileSync(process.argv[2], 'utf8');
const cguSrc = fs.readFileSync(process.argv[3], 'utf8');

// ── ferramenta da CGU: dados + motor (trecho sem interface) ──
const s = cguSrc.indexOf('var PRELS='), e = cguSrc.indexOf('/* ───────── Construtor de elementos');
if (s < 0 || e < 0) throw new Error('estrutura da página da CGU mudou: marcadores não encontrados');
const cgu = {};
vm.createContext(cgu);
vm.runInContext(cguSrc.slice(s, e), cgu);

// ── calculadora: dados + motor ──
const a = html.indexOf('const PI_TETO = 5;'), b = html.indexOf('// ─── Interface da avaliação');
if (a < 0 || b < 0) throw new Error('módulo de PI não encontrado na calculadora');
const O = new Function(html.slice(a, b) + '\nreturn { PI_PRELIM, PI_COI, PI_MPI, PI_APJ_ANT, PI_APJ_POS, PI_ITEMS, piContexto, piEstado, piTeto, piPeso, piAtivo };')();

let falhas = 0;
const falha = (m) => { falhas++; if (falhas <= 15) console.log('DIVERGÊNCIA:', m); };

// ── 1. dados ──
const C = vm.runInContext('({PRELS:PRELS,COI:COI,MPI:MPI,APJ_ANT:APJ_ANT,APJ_POS:APJ_POS})', cgu);
if (C.PRELS.length !== O.PI_PRELIM.length) falha(`nº de preliminares: CGU ${C.PRELS.length} × ${O.PI_PRELIM.length}`);
C.PRELS.forEach((p, i) => { const q = O.PI_PRELIM[i] || {}; if (p.id !== q.k || p.t !== q.q || p.n !== q.hint) falha('preliminar ' + p.id); });
let nItens = 0;
[['COI', O.PI_COI], ['MPI', O.PI_MPI], ['APJ_ANT', O.PI_APJ_ANT], ['APJ_POS', O.PI_APJ_POS]].forEach(([nome, gs]) => {
  const cg = C[nome];
  if (cg.length !== gs.length) falha(`bloco ${nome}: nº de grupos CGU ${cg.length} × ${gs.length}`);
  cg.forEach((g, gi) => {
    const h = gs[gi] || { items: [] };
    if (g.id !== h.id || g.label !== h.label || (g.cond || '') !== (h.cond || '') || (g.recebe || '') !== (h.recebe || '')) falha(`grupo ${g.id}`);
    if (g.items.length !== h.items.length) falha(`grupo ${g.id}: nº de itens CGU ${g.items.length} × ${h.items.length}`);
    g.items.forEach((it, ii) => {
      nItens++;
      const o = h.items[ii] || {};
      for (const [kc, ko] of [['id', 'c'], ['p', 'p'], ['t', 't']]) if (it[kc] !== o[ko]) falha(`item ${it.id}: campo ${kc}`);
      for (const k of ['neg', 'cond', 'b12', 'b11c', 'i']) if ((it[k] || '') !== (o[k] || '')) falha(`item ${it.id}: campo ${k}`);
    });
  });
});
console.log(`dados: ${C.PRELS.length} preliminares e ${nItens} quesitos comparados campo a campo`);

// ── 2. motor ──
let seed = 20261218;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const COD = { 0: 'nao', 1: 'parc', 2: 'sim' };
let n = 0;
function compara(prelim, answers, tag) {
  cgu.S.P = {}; cgu.S.R = {};
  O.PI_PRELIM.forEach(p => { if (prelim[p.id] !== undefined) cgu.S.P[p.k] = prelim[p.id] === 2 ? 'sim' : 'nao'; });
  O.PI_ITEMS.forEach(it => { if (answers[it.id] !== undefined) cgu.S.R[it.c] = COD[answers[it.id]]; });
  const x = vm.runInContext('estado()', cgu);
  const tx = vm.runInContext('[teto(COI),teto(MPI),teto(estado().apjG)]', cgu);
  const ctx = O.piContexto(prelim, answers);
  const y = O.piEstado(ctx);
  const ty = [O.piTeto(O.PI_COI, ctx), O.piTeto(O.PI_MPI, ctx), O.piTeto(y.apjG, ctx)];
  n++;
  if (!(x.coi === y.coi && x.mpi === y.mpi && x.apj === y.apj && x.et1 === y.et1 && x.raw === y.raw && x.score === y.score &&
        x.formal === y.formal && x.isAnt === y.isAnt && tx[0] === ty[0] && tx[1] === ty[1] && tx[2] === ty[2]))
    falha(tag + ' ' + JSON.stringify({ cgu: [x.coi, x.mpi, x.apj, x.raw, x.score, x.formal], nosso: [y.coi, y.mpi, y.apj, y.raw, y.score, y.formal] }));
  [['COI', O.PI_COI], ['MPI', O.PI_MPI], ['APJ_ANT', O.PI_APJ_ANT], ['APJ_POS', O.PI_APJ_POS]].forEach(([nome, gs]) => {
    gs.forEach(g => g.items.forEach(it => {
      cgu.__g = g.id; cgu.__i = it.c; cgu.__n = nome;
      const r = vm.runInContext('(function(){var gs=({COI:COI,MPI:MPI,APJ_ANT:APJ_ANT,APJ_POS:APJ_POS})[__n];var g=gs.filter(function(x){return x.id===__g})[0];var it=g.items.filter(function(x){return x.id===__i})[0];return [peso(it,g,gs),ativo(g)&&ativo(it)];})()', cgu);
      if (r[0] !== O.piPeso(it, g, gs, ctx) || r[1] !== (O.piAtivo(g, ctx) && O.piAtivo(it, ctx))) falha(tag + ' peso/aplicabilidade ' + it.c);
    }));
  });
}
for (let m = 0; m < 256; m++) {           // todas as combinações de preliminares × respostas uniformes
  const prelim = {}; O.PI_PRELIM.forEach((p, i) => { prelim[p.id] = (m >> i) & 1 ? 2 : 0; });
  [2, 0, 1, 'pos'].forEach(v => { const ans = {}; O.PI_ITEMS.forEach(it => { ans[it.id] = v === 'pos' ? (it.neg ? 0 : 2) : v; }); compara(prelim, ans, 'grade ' + m + '/' + v); });
}
for (let k = 0; k < 2000; k++) {          // preliminares e quesitos parcialmente respondidos
  const prelim = {}; O.PI_PRELIM.forEach(p => { const x = rnd(); if (x < .4) prelim[p.id] = 2; else if (x < .8) prelim[p.id] = 0; });
  const ans = {}, dens = rnd();
  O.PI_ITEMS.forEach(it => { if (rnd() < .1) return; const x = rnd(); ans[it.id] = it.neg ? (x < dens * .3 ? 2 : 0) : (x < dens ? 2 : x < dens + (1 - dens) / 2 ? 1 : 0); });
  compara(prelim, ans, 'parcial ' + k);
}
for (let k = 0; k < 20000; k++) {         // aleatório uniforme
  const prelim = {}; O.PI_PRELIM.forEach(p => { prelim[p.id] = rnd() < .5 ? 2 : 0; });
  const ans = {}; O.PI_ITEMS.forEach(it => { ans[it.id] = Math.floor(rnd() * 3); });
  compara(prelim, ans, 'uniforme ' + k);
}
for (let k = 0; k < 20000; k++) {         // programas fortes (região do fator 1,25)
  const prelim = {}; O.PI_PRELIM.forEach(p => { prelim[p.id] = rnd() < .5 ? 2 : 0; });
  const ans = {}; O.PI_ITEMS.forEach(it => { const x = rnd(); ans[it.id] = it.neg ? (x < .03 ? 2 : 0) : (x < .75 ? 2 : x < .9 ? 1 : 0); });
  compara(prelim, ans, 'forte ' + k);
}
console.log(`motor: ${n} avaliações comparadas`);
console.log(falhas ? `RESULTADO: ${falhas} divergência(s)` : 'RESULTADO: equivalência integral — nenhuma divergência');
process.exit(falhas ? 1 : 0);
