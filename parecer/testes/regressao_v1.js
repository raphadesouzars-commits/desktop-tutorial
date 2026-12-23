/* Compara, para todas as atividades e situações, o texto do parecer da versão 2 com o da versão 1.
   Uso: node parecer/testes/regressao_v1.js   (precisa do Playwright com Chromium) */
const {chromium} = require("playwright"), path = require("path"), R = path.resolve(__dirname, "../..");
const FN = () => { const out = {};
  const set = (id, v) => { document.getElementById(id).value = v; };
  set("nome", "Fulana de Tal"); set("matricula", "1234567"); set("numero", "10"); set("processo", "10265.000001/2026-00"); set("unidade", "DRF Teste"); set("genero", "f"); set("data", "2026-12-01");
  set("q2", "Exercer a atividade privada."); set("q7", "Sim, dados fiscais."); set("q8", "Não");
  for (const m of MODELOS) for (const v of m.variantes){ if (atv !== m) selecionarAtividade(m.id); selecionarVariante(v.id); out[m.id + "/" + v.id] = textoPuro(); }
  return out; };
(async () => {
  const b = await chromium.launch(), r = [];
  for (const f of ["gerador-parecer-conflito.html", "gerador-parecer-conflito-v2.html"]){ const p = await b.newPage(); await p.goto("file://" + path.join(R, f)); r.push(await p.evaluate(FN)); }
  await b.close();
  // a situação em branco (__livre__) não entra: na versão 2 ela não presume conclusão; as situações novas da versão 2 não existem na 1
  // única diferença esperada: a dica do campo "Fundamentos", que citava a aba extinta
  const lim = t => t.replace(/ NA ABA ANÁLISE INTELIGENTE/g, "");
  const ks = Object.keys(r[0]).filter(k => !k.endsWith("/__livre__")), dif = ks.filter(k => lim(r[0][k]) !== lim(r[1][k] || ""));
  console.log(`${ks.length} situações comparadas, ${dif.length} diferente(s)`);
  for (const k of dif.slice(0, 5)){ const a = lim(r[0][k]).split("\n"), c = lim(r[1][k] || "").split("\n"), i = a.findIndex((l, n) => l !== c[n]); console.log(k, "\n  v1:", a[i], "\n  v2:", c[i]); }
  process.exit(dif.length || ks.some(k => !(k in r[1])) ? 1 : 0);
})();
