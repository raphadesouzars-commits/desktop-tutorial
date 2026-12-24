/* ---------- montagem do texto: nome da atividade, um bloco de análise por atividade, ementa por resultado ---------- */
const juntaE = l => l.length > 1 ? l.slice(0, -1).join(", ") + " e " + l[l.length - 1] : l[0] || "";
const letraMin = s => /^[A-ZÀ-Ý][a-zà-ÿ]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
const INF = "\\p{L}{2,}(?:ar|er|ir|or)";
const NOMINAL = {vender: "venda", revender: "revenda", produzir: "produção", criar: "criação", fabricar: "fabricação", elaborar: "elaboração", organizar: "organização", administrar: "administração", gravar: "gravação", traduzir: "tradução", alugar: "locação", locar: "locação", gerenciar: "gerência", desenvolver: "desenvolvimento", avaliar: "avaliação", revisar: "revisão", importar: "importação", exportar: "exportação", transportar: "transporte", instalar: "instalação", representar: "representação", constituir: "constituição", publicar: "publicação", manter: "manutenção"};
/* "Atuar como mediador" -> "mediador"; "vender doces" -> "venda de doces". Com mais de um verbo, mantém o infinitivo, que os pareceres também usam ("a atividade de ministrar aulas") */
const OUTRO_VERBO = new RegExp("(?:\\be|\\bou|,) (?:" + INF + ")(?![\\p{L}])", "iu");
function nominal(t){
  let s = letraMin(semPretensao(String(t).replace(/\s+/g, " ").trim()).replace(/[.;,:\s]+$/, ""));
  s = s.replace(/^(?:exercer|desempenhar) (?:as? |o )?(?:atividades?|fun[çc][ãa]o|cargo|encargo) (?:de|como) (?!\p{L}+[aei]r(?![\p{L}]))/iu, "");
  if (OUTRO_VERBO.test(s)) return s;   // "ministrar aulas e orientar casos": trocar só o primeiro verbo quebraria a frase
  s = s.replace(/^(exercer|desempenhar|realizar|desenvolver) (?:as? |o )?(?:atividades?|fun[çc][ãa]o|cargo|encargo|profiss[ãa]o|of[íi]cio)(?: privadas?| remuneradas?)? (?:de|como) /i, "").replace(/^(?:exercer|praticar) [ao]s? /i, "").replace(/^(?:atuar|trabalhar) como /i, "").replace(/^ser (?!contrat|remuner)/i, "").replace(/^(?:ministrar|dar|proferir|lecionar) (?=(?:aulas?|cursos?|palestras?|treinamentos?|oficinas?|mentorias?)\b)/i, "").replace(/^prestar (?=consultoria|assessoria|mentoria|assist[êe]ncia)/i, "").replace(/^participar d(?:[eao]|as|os) /i, "participação em ").replace(/^prestar servi[çc]os? /i, "prestação de serviços ");
  const m = s.match(/^(\p{L}+) (?:(os|as|o|a) )?(.+)$/u);
  if (m && NOMINAL[m[1]] && !/^(?:em|para|por|com|n[ao]s?|pel[ao]s?|de|d[ao]s?)\b/i.test(m[3])) s = `${NOMINAL[m[1]]} d${m[2] || "e"} ${m[3]}`;
  return letraMin(s);
}
/* como o parecer cita a atividade: o nome da ficha, a forma nominal do que o pedido diz ou, se for um relato, o próprio trecho entre aspas */
function nomeAtv(rot){
  const f = fichaDe(rot); if (f && f.nome) return lit(letraMin(f.nome.replace(/[.;,:\s]+$/, "")));
  const curto = t => { let s = String(t).trim().split(/\.\s+(?=[A-ZÀ-Ý])/)[0]; if (s.length > 110) s = s.split(/,? (?=mediante |destinad[oa]s? |com monetiza|para publica)/)[0].replace(/[,\s]+$/, ""); return s; };   // só a primeira frase, sem o complemento
  const n = nominal(f && f.desc || curto(rot));
  return f || n.length <= 200 && !/\b(eu|meus?|minhas?|sou|pretendo|gostaria|tenho|estou|consulto)\b/i.test(n) ? lit(n) : `“${lit(String(rot).trim().replace(/[.;]+$/, ""))}”`;
}
const fechaAposto = n => { const u = n.split(/,\s*/).pop();   // "consultoria, sem gerência," fecha o aposto; em enumeração ("riscos, logística e comércio") não há vírgula antes do verbo
  return /,/.test(n) && !/”$/.test(n) && (!/ e /.test(u) || /^(sem|com|inclusive|como|em|n[ao]s?|por|mediante|para)\b/.test(u)) ? n + "," : n; };
const juntaNomes = l => l.length > 1 && l.some(x => /,| e /.test(x)) ? l.slice(0, -1).join("; de ") + "; e de " + l[l.length - 1] : juntaE(l);
/* título da ementa: só o núcleo do nome */
const tituloDe = n => { let t = n.replace(/[“”]/g, ""); if (t.length > 100){ const ps = t.split(/(?=, | para | mediante | por meio )/); t = ""; for (const p of ps){ if (t.length >= 25) break; t += p; } t = t.replace(/[,\s]+$/, ""); } return t.toUpperCase() + "."; };
const incisosMarcados = () => ROMANOS.filter((_, i) => $("inc" + i).checked);
const nosTermos = lista => { const l = lista && lista.length ? lista : incisosMarcados(); return l.length ? `nos termos do art. 5º, ${l.length > 1 ? "incisos" : "inciso"} ${juntaE(l)}, da Lei nº 12.813, de 2013` : "nos termos da Lei nº 12.813, de 2013"; };
const COGEP = "Coordenação-Geral de Gestão de Pessoas da Receita Federal do Brasil (Cogep/RFB)";

/* itens do pedido tratados por uma parte do parecer e os fundamentos da lógica em uso para cada um */
const itensDaParte = pt => porItemAtivo() ? itensPedido.map((it, k) => ({it, k})).filter(({it}) => pt.a === atv ? !it.outra && it.comp : (it.outra || "").split("/")[0] === pt.a.id) : [];
const usoDe = it => LOGICA.uso.find(u => u.rot === it.rot && u.res === it.res);
/* incisos que os fundamentos daquela atividade transcrevem, limitados aos marcados no enquadramento */
function incisosDe(it){
  const u = usoDe(it), pt = partes().find(p => itensDaParte(p).some(x => x.it === it)), bl = u ? u.paras.filter(x => x.cit).map(x => x.cit) : pt ? pt.v.corpo.filter(b => b.t === "cit").map(b => b.x) : [];
  const l = ROMANOS.filter(r => bl.some(x => /art\. 5º configura/i.test(x[0]) && x.some(y => new RegExp("^\\s*" + r + "\\s*[-–]").test(y)))); if (!l.length && u && u.inc) l.push(...ROMANOS.filter(r => u.inc.includes(r))); const m = l.filter(r => incisosMarcados().includes(r));
  return m.length ? m : l;
}
/* o texto do modelo sai quando a análise de todas as atividades dele foi redigida para o caso concreto: um só bloco por atividade */
const substituida = pt => { const l = itensDaParte(pt); return l.length > 0 && l.every(({it}) => usoDe(it)) || porItemAtivo() && pt.v.id === "__livre__" && !(valoresCampos.fundamentos || "").trim() && LOGICA.uso.length > 0; };
/* pontos do caso que o texto do modelo não trata: administração de empresa em situação de conflito e patrocínio de canal ou conteúdo */
const RE_GERE = /\b(socio[- ]?administrador|socia[- ]?administradora|administrador(a)? d[aeo]|gerente d[aeo]|gerir|diretor(a)? (administrativ|financeir|comercial|geral|executiv)\w*|(administrar|gerenciar|dirigir) (a |uma |sua |minha )?(empresa|sociedade|firma)|(administracao|gerencia|gestao) d[aeo] (uma |sua |minha )?(empresa|sociedade|firma))/;
const RE_PATRO = /patroc|parceri|publicidade|anunciant|monetiz/;
const PARA_GERE = () => "Além do conflito de interesses, cabe registrar que a gerência ou a administração de sociedade privada é vedada ao servidor pelo art. 117, inciso X, da Lei nº 8.112, de 11 de dezembro de 1990, ainda que exercida por procuração ou em empresa de familiares, o que constitui impedimento autônomo à pretensão.";
function paraPatrocinio(rot){
  const f = fichaDe(rot), t = norm((f ? [f.desc, f.detalhes, f.interesse].join(" ") : rot) + " " + base(2)); if (!RE_PATRO.test(t)) return "";
  const fato = f && f.interesse && RE_PATRO.test(norm(f.interesse)) ? ` Consta das informações prestadas que ${minuscula(f.interesse.replace(/[.;\s]+$/, "").replace(/^segundo [oa] servidora?, /i, ""))}. Vínculo dessa natureza não deve ser estabelecido sem nova consulta, com a identificação da empresa e de seus interesses perante a RFB.` : "";
  return `Quanto à monetização, {{g:o servidor|a servidora}} não pode aceitar patrocínio, publicidade contratada ou parceria de pessoa ou empresa que tenha interesse em decisão sua ou na atuação da unidade em que trabalha, sob pena de incidência no inciso II do art. 5º da Lei nº 12.813, de 2013.${fato}`;
}
/* informação interna ligada à função: norma em elaboração e critérios de seleção ou de risco */
function paraInterno(t){
  const fu = norm([5, 6, 7, 8].map(i => base(i)).join(" ") + (FICHA.u ? " " + FICHA.u.func.desc + " " + FICHA.u.func.atua : "")), l = [];
  if (/tribut|\bcbs\b|\bibs\b|legislac|norma/.test(t) && /(estudos?|discuss\w+|documentos?|grupos? de trabalho|minutas?|propostas?)[^.;]{0,60}(intern|institucion|reforma|legislac|normativ)|alterac\w+ (normativ|legislativ)/.test(fu)) l.push("antecipar, comentar ou utilizar estudos, minutas, propostas ou discussões internas sobre normas ainda não publicadas");
  if (/risco|fraude|dados|fiscaliza|aduan|comercio exterior|importa|logistic/.test(t) && /indicador\w* (internos? )?de risco|gestao de riscos|selecao (fiscal|de (contribuintes|operac))|criterios de selecao|metodologias/.test(fu)) l.push("revelar ou utilizar critérios de seleção, indicadores de risco ou metodologias internas da RFB");
  return l.length ? `Em razão das atribuições exercidas, {{g:o servidor|a servidora}} não poderá, em nenhuma hipótese, ${l.join(", nem ")}, ainda que a título de exemplo, sob pena de incidência no inciso I do art. 5º da Lei nº 12.813, de 2013.` : "";
}
/* atribuição do cargo que coincide com a matéria da atividade: Decreto nº 6.641/2008, com a redação do Decreto nº 13.195/2026 */
const ATRIB = {
  ATRFB: [[/\boea\b|operador\w* economicos? autorizad/, "à habilitação, ao monitoramento e ao atendimento de operadores econômicos autorizados", "alínea “a”"], [/risco/, "à gestão de riscos tributários e aduaneiros", "alínea “d”"], [/restituic|compensac\w+ de tribut|credito\w* tribut/, "aos pedidos de restituição ou compensação de tributos e de reconhecimento de benefícios fiscais", "alínea “f”"], [/(beneficios?|incentivos?) (fisca|tribut)/, "ao controle da fruição de benefícios fiscais", "alínea “g”"]],
  AFRFB: [[/restituic|compensac\w+ de tribut|credito\w* tribut|(beneficios?|incentivos?) (fisca|tribut)/, "as decisões em processos de restituição ou compensação de tributos e de reconhecimento de benefícios fiscais", "alínea “b”"], [/aduan|importa|exporta|comercio exterior|\boea\b/, "os procedimentos de fiscalização, inclusive os relacionados com o controle aduaneiro", "alínea “c”"], [/consultori\w* tribut|legislacao tribut|reforma tributaria|\bcbs\b|\bibs\b/, "a orientação do sujeito passivo quanto à interpretação da legislação tributária", "alínea “e”"]]};
function paraAtribuicao(t){
  const c = $("cargoSel").value, a = (ATRIB[c] || []).filter(([r]) => r.test(t)); if (!a.length) return "";
  const lista = l => l.length > 1 ? l.slice(0, -1).join(", ") + (c === "ATRFB" ? " e " : ", bem como ") + l[l.length - 1] : l[0], al = a.map(x => x[2]).map((x, i) => i ? x.replace("alínea ", "") : x), als = al.length > 1 ? al.slice(0, -1).join(", ").replace("alínea", "alíneas") + " e " + al[al.length - 1] : al[0];
  return c === "ATRFB" ? `Cabe observar que o Decreto nº 6.641, de 10 de novembro de 2008, com a redação dada pelo Decreto nº 13.195, de 2 de dezembro de 2026, inclui entre as atribuições do cargo de Analista-Tributário as atividades técnicas, acessórias ou preparatórias relativas ${lista(a.map(x => x[1]))} (art. 3º, parágrafo único, inciso VI, ${als}), o que evidencia a correlação entre a atividade pretendida e o cargo.`
    : `Cabe observar que o Decreto nº 6.641, de 10 de novembro de 2008, inclui entre as atribuições privativas do cargo de Auditor-Fiscal ${lista(a.map(x => x[1]))} (art. 2º, inciso I, ${als}), o que evidencia a correlação entre a atividade pretendida e o cargo.`;
}
function completar(pt, ditos){
  if (pt.v.id === "__livre__" || !Array.isArray(pt.v.corpo)) return pt;
  const its = itensDaParteCrua(pt), rot = its.length ? its[0].rot : porItemAtivo() ? "" : textoPrincipal(); if (!rot) return pt;
  const f = fichaDe(rot), t = norm(f ? [f.desc, f.nome, f.papel].filter(Boolean).join("; ") : rot), tds = norm((its.length ? its : [{rot}]).map(i => { const g = fichaDe(i.rot); return g ? g.desc + "; " + g.nome : i.rot; }).join("; ")), corpo = JSON.stringify(pt.v.corpo), novo = [];
  if (pt.v.resultado === "conflito" && RE_GERE.test(t) && !/117/.test(corpo)) novo.push(PARA_GERE());
  if (pt.a.id === "conteudo_digital" && pt.v.resultado.startsWith("sem_") && !/patroc/i.test(corpo)){ const p = paraPatrocinio(rot); if (p) novo.push(p); }
  if (pt.v.resultado === "conflito" && !/6\.641/.test(corpo)){ const p = paraAtribuicao(tds); if (p && !LOGICA.uso.some(u => u.paras.includes(p))) novo.push(p); }
  if (["magisterio", "palestras", "escritor", "conteudo_digital", "mestrado"].includes(pt.a.id) && pt.v.resultado.startsWith("sem_")){ const p = paraInterno(t); if (p) novo.push(ditos.has(p) || LOGICA.uso.some(u => u.paras.includes(p)) ? `É vedado {{g:ao servidor|à servidora}} utilizar ou divulgar, ${({escritor: "nas publicações", conteudo_digital: "nos conteúdos", palestras: "nas palestras", magisterio: "nas aulas"})[pt.a.id] || "na atividade"}, informações internas da RFB, relacionadas às atribuições exercidas, que não sejam de domínio público, sob pena de incidência no inciso I do art. 5º da Lei nº 12.813, de 2013.` : p); ditos.add(p); }
  if (!novo.length) return pt; const c = pt.v.corpo.slice(), fim = c.length && c[c.length - 1].t === "p" ? c.length - 1 : c.length;   // antes do parágrafo de conclusão
  c.splice(fim, 0, ...novo.map(x => ({t: "p", x}))); return {...pt, v: {...pt.v, corpo: c}};
}
/* campo do modelo que a ficha já responde */
function campoDaFicha(id){
  if (!FICHA.u || !["relacao_funcao", "contratantes", "descricao_correlacao"].includes(id)) return "";
  if (id === "descricao_correlacao") return FICHA.u.func.atua ? "que atua " + FICHA.u.func.atua.replace(/[.;\s]+$/, "") : "";
  const pt = partes().find(p => (p.v.campos || []).some(c => c.id === id)); if (!pt) return "";
  const rots = porItemAtivo() ? itensDaParteCrua(pt).map(i => i.rot) : [textoPrincipal()], fs = rots.map(fichaDe).filter(Boolean);
  if (id === "contratantes") return [...new Set(fs.map(f => f.quem).filter(q => q && !/ju[íi]z|justi[çc]a|judici[áa]rio/i.test(q)))].map(q => minuscula(q.replace(/[.;\s]+$/, ""))).join(" e ");
  const f = fs.find(f => f.nexo); if (!f) return ""; const lim = t => minuscula(t.replace(/[.;\s]+$/, ""));
  return lim(f.nexo) + (f.rfb === "sim" && f.interesse ? `. Além disso, ${lim(f.interesse)}` : "");
}
const partesTexto = () => partes().filter(pt => !substituida(pt)).map((ditos => pt => completar(pt, ditos))(new Set()));

/* frase com campo opcional vazio que ficaria quebrada ("concedida pela, nos moldes do,"): o parágrafo sai e a conferência avisa */
let OMITIDOS = [];
const RE_QUEBRA = /“\s*”|"\s*"|\(\s*\)|(?:^|\s)(?:d[aeo]s?|pel[ao]s?|em|n[ao]s?|ao?s?|moldes d[eo])\s*[,.;:](?!\d)/i;
function semDado(b){
  const cs = (Array.isArray(b.x) ? b.x.join(" ") : b.x).match(/\{\{(?!g:)(.*?)\}\}/g) || [], v = cs.map(c => todosCampos().find(k => k.id === c.slice(2, -2))).filter(c => c && c.obrigatorio === false && !(valoresCampos[c.id] || "").trim());
  return v.length ? v.map(c => c.rotulo) : null;
}
const concorda = x => x.replace(/\bpara a (?!mulher|militar|popular|titular|particular)(?=\p{L}{2,}[aei]r(?![\p{L}]))/gu, "para ");

/* transcrições: o mesmo dispositivo entra uma vez; a frase que o anunciava passa a remeter à transcrição anterior */
/* junta as transcrições do art. 5º em uma só, na primeira vez em que aparece, com todos os incisos citados no parecer */
function unirArt5(fund){
  const linhas = b => b.x.flatMap(l => l.split("\n")).map(l => l.trim()).filter(Boolean), inciso = l => (l.match(/^[“"]?([IV]+)\s*[-–—]/) || [])[1], salto = l => /^[“"]?\(?\s*(\.{3}|…)\s*\)?[”"]?$/.test(l);
  const alvo = fund.filter(b => { if (b.t !== "cit") return false; const l = linhas(b); return /^art 5o? configura conflito/.test(norm(l[0]).replace(/[^a-z0-9]+/g, " ").trim()) && l.slice(1).every(x => salto(x) || ROMANOS.includes(inciso(x))); });
  if (alvo.length < 2) return fund;
  const tem = {}; alvo.forEach(b => linhas(b).slice(1).forEach(l => { const r = inciso(l); if (r && !tem[r]) tem[r] = l.replace(/^[“"]|[”"]$/g, ""); }));
  const rs = ROMANOS.filter(r => tem[r]), x = [linhas(alvo[0])[0].replace(/^[“"]/, "")]; rs.forEach((r, k) => { const i = ROMANOS.indexOf(r); if (i > (k ? ROMANOS.indexOf(rs[k - 1]) + 1 : 0)) x[x.length - 1] += "\n(...)"; x.push(tem[r]); });
  return fund.map(b => alvo.includes(b) ? {...b, x: x.slice()} : b);   // as repetidas ficam iguais à primeira e saem em semRepetir
}
function semRepetir(fund){
  fund = unirArt5(fund);
  const vistas = new Set(), out = []; let conceito = false;
  for (const b of fund){
    if (b.t === "p"){
      const n = norm(b.x); if (/no inciso i do art(igo|\.) 3º?o?, conceitua conflito/.test(n)){ if (conceito) continue; conceito = true; }
      out.push(b); continue;
    }
    if (b.t !== "cit"){ out.push(b); continue; }
    const ls = b.x.flatMap(l => l.split("\n")).map(l => norm(l).replace(/[^a-z0-9]+/g, " ").trim()).filter(l => l.length > 3).map(l => l.slice(0, 70)), ch = ls[0] + "|";
    if (/^art 5 configura conflito/.test(ls[0]) && ls.every(l => vistas.has(ch.slice(0, 25) + l))){
      const a = out[out.length - 1]; if (a && a.t === "p" && /:\s*$/.test(a.x)) a.x = a.x.replace(/:\s*$/, ", conforme o dispositivo acima transcrito.");
      continue;
    }
    if (/^art 5 configura conflito/.test(ls[0])) ls.forEach(l => vistas.add(ch.slice(0, 25) + l));
    out.push(b);
  }
  return out;
}

/* abertura dos fundamentos quando o pedido traz várias atividades */
const aberturaItens = () => [`Pelo teor ${$("tipo") && $("tipo").value === "consulta" ? "da consulta" : "do pedido"}, depreende-se que {{g:o servidor|a servidora}} pretende exercer as seguintes atividades, concomitantemente com o cargo de {{cargo}}: ${itensPedido.map(i => `${i.letra}) ${nomeAtv(i.rot)}`).join("; ")}. Considerando a diversidade dos objetivos, as atividades serão analisadas separadamente.`];

/* ementa de pedido com várias atividades: um parágrafo por resultado, com o nome de cada uma */
function ementaItens(d){
  const g = new Map(); itensPedido.forEach(i => { const k = i.res === "conflito" ? "conflito/" + incisosDe(i).join() : i.res === "outro" ? "outro/" + i.motivo : i.res || "pend/" + i.letra; (g.get(k) || g.set(k, []).get(k)).push(i); });
  const no = l => juntaNomes(l.map(i => nomeAtv(i.rot))), ex = l => `o exercício ${l.length > 1 ? "das atividades" : "da atividade"} de ${no(l)}`;
  const F = {sem_conflito: l => `Não configura conflito de interesses ${ex(l)}.`, sem_conflito_ressalvas: l => `Não configura conflito de interesses, desde que observadas as ressalvas, ${ex(l)}.`,
    conflito: l => `Configura conflito de interesses ${ex(l)}, ${nosTermos(ROMANOS.filter(r => l.some(i => incisosDe(i).includes(r))))}.`, outro: l => `Não pode ser autorizado ${ex(l)}, em razão de ${lit(l[0].motivo.trim()) || "impedimento de outra ordem"}.`,
    complementar: l => `Necessidade de complementação das informações quanto ${l.length > 1 ? "às atividades" : "à atividade"} de ${no(l)}.`, nao_tratada: l => `Não ${l.length > 1 ? "são objeto deste Parecer as atividades" : "é objeto deste Parecer a atividade"} de ${no(l)}.`};
  return [preencher(`${d.tipo === "pedido" ? "Pedido de autorização para o exercício" : "Consulta sobre o exercício"} de atividades privadas concomitantemente com o cargo de {{cargo}}.`, d)].concat([...g].map(([k, l]) => F[k.split("/")[0]] ? F[k.split("/")[0]](l) : `${falta("conclusão do item " + k.slice(5))}: ${no(l)}.`));
}
/* conclusão de cada atividade */
function fraseItem(it){
  const nome = `o exercício da atividade de ${fechaAposto(nomeAtv(it.rot))} `;
  return ({sem_conflito: nome + "não configura conflito de interesses, nos termos da Lei nº 12.813, de 2013", sem_conflito_ressalvas: nome + "não configura conflito de interesses, desde que observadas as ressalvas acima expostas",
    conflito: nome + "configura conflito de interesses, " + nosTermos(incisosDe(it)), outro: nome + "não pode ser autorizado nos termos pretendidos, em razão de " + (lit(it.motivo.trim()) || falta("fundamento do impedimento, item " + it.letra)),
    complementar: nome + "não pode ser avaliado com as informações prestadas, sendo necessária a complementação do pedido", nao_tratada: nome + "não é objeto do presente Parecer"})[it.res] || nome + falta("conclusão do item " + it.letra);
}
/* lacunas do pedido, para a devolução */
function lacunas(){
  const rots = porItemAtivo() ? itensPedido.filter(i => i.res === "complementar").map(i => i.rot) : [textoPrincipal()], n = juntaNomes(rots.map(nomeAtv));
  return `em que consiste e como será exercida a atividade de ${n}; se haverá participação em sociedade e, nesse caso, se com gerência ou administração; e quem contratará ou será atendido, informando se tem processo, contrato ou outro interesse na RFB`;
}
const devolucao = () => `Dessa forma, propõe-se o retorno dos autos à ${COGEP}, para que seja oportunizado {{g:ao interessado|à interessada}} complementar as informações inicialmente prestadas, ${[vari].concat(extras.map(e => e.v)).some(v => v && v.id === "informacoes_insuficientes") ? "a fim de suprir as lacunas apontadas nos fundamentos acima" : "esclarecendo: " + lacunas()}.`;

/* situações cujo texto narra um caso específico. Se a ficha descreve outra coisa (ex.: "artes plásticas, com exposição" para esculturas de gelo em festas),
   a conclusão do modelo permanece, mas os fundamentos passam a tratar da atividade do pedido */
const NARRA = {"conteudo_digital/somente_conteudo": /canal|video|youtub|instagram|redes? socia|podcast|\blives?\b|tik ?tok/, "artes_plasticas_ilustracao/artes_plasticas_exposicao_venda": /exposic|galeria|vernissage/, "ator_audiovisual/": /\bator(es)?\b|atriz|figura(nte|cao)|filme|novela|teatr|cinema|\bseries?\b/, "tecnico_esportivo/": /\btrein|\btecnic[oa] d|instrut|preparador/,
  "escritor/": /\blivros?\b|romance|\bcontos\b|poesia|e-?books?|\bobras?\b|escritor/, "investigacao_particular/": /investiga\w* (particular|privad)|detetive|localiza\w* (de )?(pessoas|bens|devedor)|patrimoni/, "turismo/": /excurs|turis|viage|viaja|\bguia\b/, "turismo/turismo_compras_conflito": /compras|exterior|paragua/,
  "presidente_entidade/presidente_i": /relig|igreja|templo|paroqui|culto|pastor/, "tesoureiro/tesoureiro_": /relig|igreja|templo|paroqui|culto|pastor|macon/, "direcao_associacao/": /associa|entidade|clube|instituto|\bong\b/};
const destoa = (pt, f) => { const k = pt.a.id + "/" + pt.v.id, t = norm([f.desc, f.nome, f.papel, f.trecho].filter(Boolean).join(" ")); return Object.entries(NARRA).some(([p, r]) => k.startsWith(p) && !r.test(t)); };
let ADAPT = {sig: "", v: {}};
function adaptar(pt){
  if (!FICHA.u || pt.v.id === "__livre__" || !["sem_conflito_ressalvas", "sem_conflito", "conflito"].includes(pt.v.resultado) || pt.v.original) return pt;
  const its = itensDaParteCrua(pt); if (porItemAtivo() && its.length !== 1) return pt;
  const rot = its.length ? its[0].rot : textoPrincipal(), f = fichaDe(rot); if (!f || !destoa(pt, f)) return pt;
  const sig = JSON.stringify([FICHA.u.ats, FICHA.u.func, itensPedido.map(i => i.res), incisosMarcados()]); if (ADAPT.sig !== sig) ADAPT = {sig, v: {}};
  const k = pt.a.id + "/" + pt.v.id + "/" + rot;
  if (!ADAPT.v[k]){ const L = logica(rot); if (!L || pt.v.resultado === "conflito" && !L.H.some(h => h.res === "conflito")) ADAPT.v[k] = pt.v;
    else { const nome = nomeAtv(rot), corpo = parasLogica(L, pt.v.resultado === "conflito" ? "conflito" : "sem_conflito_ressalvas", rot).map(x => x.cit ? {t: "cit", x: x.cit} : {t: "p", x}).concat({t: "p", x: ""});
      ADAPT.v[k] = {...efetiva({a: pt.a, rot: nome, res: pt.v.resultado, v: {...pt.v, resultado: "x", corpo}}), trocada: "", adaptada: true, campos: [], ementaTitulo: "LEI DE CONFLITO DE INTERESSES. " + tituloDe(nome)}; } }
  return {...pt, v: ADAPT.v[k]};
}
const itensDaParteCrua = pt => porItemAtivo() ? itensPedido.filter(it => pt.a === atv ? !it.outra && it.comp : (it.outra || "").split("/")[0] === pt.a.id) : [];
