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
  // diferenças esperadas, desde a versão 2.5: erros de português corrigidos (correcoes_texto.json), ponto final no título da ementa,
  // encaminhamento sem a remessa à CGU (cabe à Comissão de Ética) e parágrafo que ficaria quebrado por falta de dado opcional
  const COR = JSON.parse(require("fs").readFileSync(path.join(__dirname, "..", "correcoes_texto.json"), "utf8"));
  const lim = t => { t = t.replace(/ NA ABA ANÁLISE INTELIGENTE/g, ""); for (const [a, b] of COR) t = t.split(a).join(b);
    return t.replace(/ para prosseguimento e remessa à Controladoria-Geral da União\./, " para prosseguimento.").replace(/Considerando a identificação de potencial conflito de interesses[^\n]*, propõe-se o encaminhamento[^\n]*Portaria Interministerial nº 333, de 19 de setembro de 2013\./, "Propõe-se o encaminhamento dos autos à Comissão de Ética da RFB para prosseguimento, conforme o disposto na Portaria SE/ME nº 15.966/2020.")
      .replace(/^([\s\S]*?\nAssunto: [^\n]*\n+)([^\n]*)/, (m, a, b) => a + (/[.!?]\s*$/.test(b) ? b : b.trimEnd() + ".")); };
  const QUEBRA = /“\s*”|"\s*"|(?:^|\s)(?:d[aeo]s?|pel[ao]s?|em|n[ao]s?|ao?s?|moldes d[eo])\s*[,.;:](?!\d)/i;
  const cmp = t => lim(t).replace(/ para a (?=exercer a atividade privada)/g, " para ").split("\n").filter(l => l.trim()).map(l => l.replace(/^\d+\.\t/, ""));
  // v1 menos os parágrafos quebrados (e a transcrição que eles anunciavam) tem de ser igual à v2
  const iguais = (a, b) => { const x = cmp(a), y = cmp(b || ""); let j = 0, caiu = false; for (const l of x){ if (l === y[j]){ j++; caiu = false; } else if (QUEBRA.test(l) || caiu) caiu = true; else return false; } return j === y.length; };
  const ks = Object.keys(r[0]).filter(k => !k.endsWith("/__livre__")), dif = ks.filter(k => !iguais(r[0][k], r[1][k]));
  console.log(`${ks.length} situações comparadas, ${dif.length} diferente(s)`);
  for (const k of dif.slice(0, 5)){ const a = lim(r[0][k]).split("\n"), c = lim(r[1][k] || "").split("\n"), i = a.findIndex((l, n) => l !== c[n]); console.log(k, "\n  v1:", a[i], "\n  v2:", c[i]); }
  process.exit(dif.length || ks.some(k => !(k in r[1])) ? 1 : 0);
})();
