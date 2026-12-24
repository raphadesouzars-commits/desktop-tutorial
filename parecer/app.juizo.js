/* ---------- prudência: o que o gerador pode presumir e o que deixa para o parecerista (regras em juizo.json) ---------- */
const JUIZO = /*__JUIZO__*/{"nucleo":{},"sempre":{},"vedadas":[],"temas":[]};
const JR = {n: Object.entries(JUIZO.nucleo).map(([id, r]) => [id, new RegExp(r, "g")]), t: JUIZO.temas.map(t => ({nome: t.nome, exceto: t.exceto || [], a: new RegExp(t.a), f: new RegExp(t.f)})), v: JUIZO.vedadas.map(v => ({...v, re: v.se ? new RegExp(v.se) : null}))};
/* texto sem o que o servidor nega, sem a formação que ele já tem e sem a profissão de familiares: nada disso é a atividade pretendida */
const soPretensao = t => semNegacao(t).replace(/\b(sou|era|fui) (ja )?(formad[oa]|bacharel\w*|graduad[oa]|licenciad[oa]) em [^.;,]*/g, " ")
  .replace(/\b(minha|meu) (esposa|marido|conjuge|companheir[oa]|mae|pai|irma|irmao|filh[oa]|cunhad[oa]|sogr[oa]|ti[oa]|prim[oa]|av[oa]) (e|era|foi|ja e|tambem e) [^.;,]*/g, m => /empresa|don[oa]/.test(m) ? m : " ")
  .replace(/\bja (dei|fui|trabalhei|atuei|acompanhei|lecionei|fiz|tive|vendi)\b(?! convidad)[^.;,]*/g, " ").replace(/\b(antes de (passar|entrar|tomar posse|ingressar)[^.;,]*|quando (eu )?era (jovem|crianca|estudante)[^.;,]*)/g, " ").replace(/\s+/g, " ").trim();
const RE_QUER = /\b(pretend\w+|quer(o|ia)|gostaria|desej\w+|convid\w+|convite|cham(ou|aram|ado|ada)|propost\w+|propos|ofereceu|ofereceram|posso|poderia|penso|pensei|planej\w+|vou|seria|atuar|exercer|trabalhar|abrir|autorizacao para)\b/g;
/* atividades cujas expressões definidoras aparecem no texto, da mais provável para a menos */
function nucleos(texto){
  const t = soPretensao(texto); if (!t) return [];
  const quer = [...t.matchAll(RE_QUER)].map(m => m.index), kw = recKw(recLimpa(t), ""), out = [];
  for (const [id, re] of JR.n){
    const ms = [...t.matchAll(re)]; if (!ms.length) continue;
    let mel = null; for (const m of ms){ const perto = quer.some(q => m.index - q >= -2 && m.index - q < 130), s = (perto ? 1.6 : 0) + 1.2 * (1 - m.index / t.length); if (!mel || s > mel.s) mel = {s, m}; }
    out.push({id, ini: mel.m.index, fim: mel.m.index + mel.m[0].length, hit: mel.m[0], sc: mel.s + 0.35 * Math.min(ms.length, 4) + 0.12 * Math.min((kw.get(id) || {sc: 0}).sc, 10) + (JR.v.some(v => v.a === id) || JUIZO.sempre[id] ? 0.9 : 0) + (["emprego_privado", "palestras", "comercio", "conteudo_digital", "filantropia"].includes(id) ? -0.5 : 0)});
  }
  return out.sort((a, b) => b.sc - a.sc);
}
/* outra atividade em texto corrido: expressão que define outra atividade em frase ou oração própria, com verbo de pretensão, ou logo depois de
   "também", "além disso", "a segunda"... Ruído conhecido: palavras de apoio ("loja", "livro") na mesma oração não contam. */
const RE_LIGA = /\b(tambem|tbm?|ainda|alem diss?o|alem d[eao]|outra (coisa|atividade|duvida)|por fim|ao mesmo tempo|paralelamente|(a )?segund[ao]|(a )?terceir[ao]|aproveito|e se (eu )?(posso|poss[oa]))\b/g;
const RE_ACAO = "(ser|dar|abrir|atuar|trabalhar|vender|fazer|presidir|ministrar|prestar|continuar|assumir|tocar|alugar|criar|escrever|participar|integrar|exercer|aceitar|ajudar|montar|cuidar)";
function outrasNoTexto(texto, ids){
  if (extrairItens(texto).length >= 2) return [];
  const t = soPretensao(texto), todas = nucleos(t), out = [], inicios = new Set(); if (!todas.length) return [];
  for (const m of t.matchAll(RE_LIGA)) inicios.add(m.index + m[0].length);
  for (const m of t.matchAll(new RegExp("(?:,? e |, |; )(?=" + RE_ACAO + " )", "g"))) inicios.add(m.index + m[0].length);
  for (const m of t.matchAll(/[.;?!]\s+(?=[^.;?!]{0,60}\b(quero|queria|pretendo|gostaria|desejo|posso|poderia|convid|chamaram|passei|consiste)\w*)/g)) inicios.add(m.index + m[0].length);
  for (const i of inicios){
    const fim = t.slice(i).search(/[.;?!]/), o = t.slice(i, fim < 0 ? i + 160 : Math.min(i + fim, i + 160)), n = nucleos(o).filter(x => x.ini < 100).sort((a, b) => a.ini - b.ini)[0];
    if (n && !ids.includes(n.id) && !out.includes(n.id)) out.push(n.id);
  }
  // a mesma oração define várias atividades? fica só a que aparece fora da oração da principal
  const princ = todas.filter(x => ids.includes(x.id)); return out.filter(id => { const x = todas.find(y => y.id === id); return !x || !princ.some(p => x.ini < p.fim && p.ini < x.fim); }).slice(0, 3);
}
const MOTIVO = {base: "", lista: []};
/* razões do caso concreto para não presumir que a atividade está liberada */
// sinais de enumeração: avisa mesmo quando a outra atividade não é reconhecida
const RE_VARIAS = /\b(duas|dois|tres|quatro) (coisas|atividades|pedidos|consultas|situacoes)\b|\ba (segunda|terceira) (e|consiste|seria|atividade)\b|\boutra (coisa|atividade|duvida)\b|\b(tambem|tb|tbm|alem disso|paralelamente|ao mesmo tempo|por fim),? (eu )?(quero|queria|penso|pretendo|gostaria|desejo|me chamaram|fui convidad[oa]|obtive|passei|uma? \w+ .{0,60}quer)\b|[.;] e (uma? |tb |tambem )/;
function variasNoTexto(texto){ return extrairItens(texto).length < 2 && partes().length < 2 && RE_VARIAS.test(norm(texto).replace(/\s+/g, " ")); }
function orientaParticulares(t){
  const m = t.match(/pagar menos (imposto|tribut)\w*|(escritorio|banca|consultoria|empresa) de (advocacia|contabilidade|consultoria|auditoria) tribut\w*|o que (a|o) (receita|fisco) (\w+ )?(olh|verific|fiscaliz|observ|busc|analis)\w*|(vencer|ganhar) (uma? )?(licitac|pregao|pregoes)\w*|(evitar|escapar d[ae]|se preparar para) .{0,20}(fiscalizac|autuac|malha)\w*/);
  return m ? `O pedido envolve orientar particulares em matéria de atuação do órgão (“${m[0].slice(0, 50)}”). Avalie os incisos I, III e IV do art. 5º.` : "";
}
function riscos(texto, id){
  const daFicha = fichaDe(texto); if (daFicha) return riscosFicha(daFicha, id);
  // "a) sim ... b) não": usa só a parte da resposta que trata do item
  const it = extrairItens($("q2").value), k = it.findIndex(i => i.rot === texto), parte = i => { const s = $("q" + i).value, p = k >= 0 && it.length >= 2 ? extrairItens(s.replace(/([a-z]\)\s*)(n[ãa]o|sim|nenhum\w*)(?=\s*[;.,\n]|\s+[a-z]\)|$)/gi, "$1$2 (resposta curta)")) : [], x = p.find(o => o.letra === it[k].letra); return x ? x.rot : s; };
  const l = [], leves = [], t = soPretensao(texto), f = semNegacao($("q6").value), v4 = parte(4), v = norm(v4), v8 = parte(8), q8 = norm(v8), sim = x => /^\s*[“"]?sim\b/i.test(x);
  for (const x of JR.t){ if (x.exceto.includes(id)) continue; const a = t.match(x.a), b = f.match(x.f); if (a && b) l.push(`A atividade (“${a[0].trim().slice(0, 40)}”) e a função atual (“${b[0].trim().slice(0, 40)}”) tratam do mesmo assunto: ${x.nome}. Avalie os incisos I, II e III do art. 5º.`); }
  { const o = orientaParticulares(t); if (o) l.push(o); }
  if (sim(v4) || !["magisterio", "palestras", "escritor", "conteudo_digital", "mestrado"].includes(id) && RE_VINC4.test(v) || /(unidade|equipe|setor|alfandega|delegacia|regiao|porto|aeroporto) (em )?(que|onde) (eu )?(atuo|trabalho|estou)|(minha|nossa) (unidade|equipe|delegacia|alfandega|regiao)|perante a (receita|rfb|alfandega)|aqui (da|na) (delegacia|receita|alfandega|unidade)/.test(semNegacao(v))) l.push("A pessoa ou empresa com quem o servidor se relacionará tem ligação com a RFB (pergunta 4). Avalie os incisos II e VII.");
  if (sim(v8) && !/\b(mas|porem|contudo|entretanto)\b.{0,60}\b(nao|nenhum)/.test(q8)) leves.push("O servidor declarou poder decisório (pergunta 8). Verifique se ele alcança a pessoa ou empresa do pedido (inciso II).");
  l.leves = leves; return l;
}
/* devolve {res, motivos}: res "pendente" quando a conclusão do modelo não deve ser presumida */
function juizo(texto, m, v, seguro){
  const lista = []; if (!v) return {res: "", motivos: lista};
  if (!texto.trim()) return v.id === "__livre__" || $("consulta").value.trim() || respostas() ? {res: "pendente", motivos: ["A pergunta 2 (descrição da atividade) está vazia ou não foi lida. Preencha antes de concluir."]} : {res: "", motivos: lista};   // sem descrição, nenhum resultado é presumido
  if (v.resultado === "complementar") return {res: "", motivos: ["O pedido não diz qual é a atividade. Sugestão: pedir complementação antes de concluir."]};
  if (!seguro) lista.push("A atividade não foi reconhecida com segurança. Escolha o modelo que descreve o caso ou redija a análise.");
  else if (v.id === "__livre__") lista.push("Nenhuma situação do modelo descreve o caso. Redija os fundamentos e escolha a conclusão.");
  const cargo = $("cargoSel").value, carreira = /^(AFRFB|ATRFB)$/.test(cargo);
  if (seguro && !carreira && cargo && /^(contabilidade|advocacia|pratico)$/.test(m.id) && v.resultado === "conflito" && !/cargo_administrativo/.test(v.id)) lista.push("O modelo se apoia na incompatibilidade prevista para a Carreira Tributária e Aduaneira (Portaria RFB nº 444/2015), e o cargo informado é outro. Confira se o fundamento se aplica.");
  if (m.id === "comercio" && v.resultado === "outro"){ const e = soPretensao(fichaTexto(texto)).match(/\b((?:roupa|movel|moveis|objeto|livro|coisa|peca|item|itens)s? usad[oa]s?|que nao usamos?|artesan\w*|croche\w*|trico|bordad\w*|caseir[oa]s?|por encomenda|eu mesm[oa] (faco|fiz|produzo)|fabricacao propria|producao propria|de vez em quando|eventual\w*)\b/); if (e) lista.push(`O pedido fala em “${e[0]}”: venda eventual, de bens próprios ou de produção pessoal pode não ser exercício do comércio (art. 117, X, da Lei nº 8.112/1990). Avalie habitualidade, escala e estrutura.`); }
  { const e = v.resultado.startsWith("sem_") && soPretensao(fichaTexto(texto)).match(/\b(rifas?|bingos?|sorteios? pagos?|jogo do bicho|agiota\w*)\b/); if (e) lista.push(`O pedido envolve “${e[0]}”, exploração que pode ser ilícita sem autorização legal. Verifique antes de concluir.`); }
  if (v.resultado.startsWith("sem_")){ const t = soPretensao(fichaTexto(texto)); if (RE_RECURSO.test(t)) lista.push("O pedido envolve usar recursos da repartição (art. 117, XVI, da Lei nº 8.112/1990)."); if (RE_AFASTA.test(t)) lista.push("A atividade exige afastamento prolongado. Verifique a jornada e se há licença ou férias que a cubram."); }
  if (m.id === "perito_judicial" && v.resultado.startsWith("sem_") && /assistente tecnic/.test(norm(texto)) && !/trabalhist/.test(norm(texto)) && /tribut|contab|credito\w* (fisca|da uniao)/.test(norm(base(2) + " " + base(4)))) lista.push("O pedido inclui assistência técnica contratada por uma das partes, e o formulário fala em matéria contábil ou tributária. Os pareceres da Coger tratam essa atuação como conflito (Portaria RFB nº 444/2015). Escolha a conclusão.");
  if (JUIZO.sempre[m.id]) lista.push(JUIZO.sempre[m.id]);
  let leves = []; if (v.resultado.startsWith("sem_")){ const r = riscos(texto, m.id); lista.push(...r); leves = r.leves; }   // poder decisório, sozinho, só avisa
  if (v.resultado === "outro" && !lista.length){ const r = riscos(texto, m.id); if (r.length) leves = ["Além do impedimento de outra ordem, há indício de conflito de interesses. " + r[0]].concat(r.leves || []); }
  return {res: lista.length ? "pendente" : "", motivos: lista.concat(leves)};
}
let AUTO_ATV = false, ATV_SEGURA = true, DECIDIDO = false, juizoSig = "";
const textoPrincipal = () => { const a = FICHA.u && atv && FICHA.u.ats.find(x => x.cat === atv.id); return a ? a.desc : base(2); };
function julgarPrincipal(){   // só enquanto a conclusão for do gerador; depois que o parecerista decide, nada muda sozinho
  if (!vari) { MOTIVO.lista = []; return; }
  const j = juizo(textoPrincipal(), atv, vari, !AUTO_ATV || ATV_SEGURA);
  MOTIVO.lista = j.motivos; if (!DECIDIDO) resPrincipal = j.res;
}
const sigItens = () => $("q2").value + "|" + (vari ? vari.id : "") + "|" + [4, 6, 8].map(i => $("q" + i).value).join("|") + $("cargoSel").value + (FICHA.u ? JSON.stringify(FICHA.u.ats) + JSON.stringify(FICHA.u.func) : "");
const sigJuizo = () => sigItens() + (atv ? atv.id : "");
function rejulgar(){
  const sig = sigJuizo();
  if (sig === juizoSig || restaurando) return; juizoSig = sig;
  const antes = resPrincipal; julgarPrincipal(); if (resPrincipal !== antes){ ajustarPadroes(); montarOvr(); }
}
function decidir(r){
  DECIDIDO = true;
  if (r === "conflito"){    // situação de conflito com fundamento genérico para este caso; as demais tratam de hipóteses específicas
    const c = atv.variantes.find(v => v.resultado === "conflito" && /redação nova/.test(v.fonte)); if (c) selecionarVariante(c.id); else selecionarAtividade("generico/conflito_materia_correlata"); return; }
  if (r === "complementar"){ selecionarAtividade("generico/informacoes_insuficientes"); DECIDIDO = true; return; }
  resPrincipal = r === vari.resultado ? "" : r; ajustarPadroes(); montarOvr(); montarExtras(); montarCampos(); render();
}
/* qual situação usar quando a atividade tem regra própria (contabilidade, gerência, procuração...) */
function situacaoVedada(id, texto){
  const t = soPretensao(fichaTexto(texto)), carreira = /^(AFRFB|ATRFB)$/.test($("cargoSel").value) || !$("cargoSel").value;
  const r = JR.v.find(v => v.a === id && (!v.cargo || carreira) && (!v.re || v.re.test(t))); return r ? r.v : "";
}
/* o parecer sobre consultoria em comércio exterior narra um contrato juntado aos autos (PAR 235/2019); sem contrato no pedido, usa o texto geral sobre intervenientes */
const semContrato = (id, texto) => id === "consultoria_comercio_exterior" && !/\baposentad/.test(norm(base(2))) && !/objeto do contrato|contrato (anexo|juntado|em anexo)|agencia de cooperacao|cooperacao (tecnica|internacional)|organismo/.test(norm(fichaTexto(texto) + " " + base(2) + " " + base(3)));
const COMEX = "interveniente_aduaneiro/interveniente_conflito";
function reconhecer(texto){
  const f = fichaDe(texto);
  if (f){   // a atividade foi identificada pelo Copilot e conferida pelo parecerista; sem tipo na ficha, nada é presumido
    if (f.cat === "vaga") return {id: "generico/informacoes_insuficientes", seguro: true};
    if (!f.cat) return null; if (semContrato(f.cat, texto)) return {id: COMEX, seguro: true}; const v = situacaoVedada(f.cat, texto); return {id: f.cat + (v ? "/" + v : ""), seguro: true};
  }
  if (/\b(uns|umas|alguns|algumas|certos|outros|diversos) (servicos?|trabalhos?|bicos?|atividades?)\b|(nao sei|a definir|ainda vou ver) (qual|o que|que tipo)/.test(norm(texto)) && !nucleos(texto).length) return {id: "generico/informacoes_insuficientes", seguro: true};
  const n = nucleos(texto); if (!n.length) return null; if (semContrato(n[0].id, texto)) return {id: COMEX, seguro: true, n};
  const v = situacaoVedada(n[0].id, texto); return {id: n[0].id + (v ? "/" + v : ""), seguro: true, n};
}
function desenharJuizo(){
  const box = $("juizoBox"); if (!box) return; let h = "";
  if (CASO.trat === "?") h += `<div class="juizo leve"><b>Confirme o tratamento</b><p>O formulário não deixa claro como tratar a pessoa no parecer.</p><button type="button" class="sec mini" data-g="m">o servidor</button> <button type="button" class="sec mini" data-g="f">a servidora</button></div>`;
  if (vari){
    const outras = FICHA.u ? [] : outrasNoTexto($("q2").value, partes().map(p => p.a.id));
    if (!FICHA.u && !outras.length && variasNoTexto($("q2").value)) h += `<div class="juizo"><b>O texto parece tratar de mais de uma atividade</b><p>O gerador não identificou as demais. Leia a pergunta 2 e, se for o caso, use “Adicionar outra atividade ao mesmo parecer”.</p></div>`;
    if (outras.length) h += `<div class="juizo"><b>O texto parece tratar de mais de uma atividade</b><p>O parecer só trata do que estiver incluído.</p>${outras.map(id => `<button type="button" class="sec mini" data-inc="${id}">＋ incluir ${escH(MODELOS.find(m => m.id === id).nome)}</button>`).join(" ")}</div>`;
    if (!porItemAtivo() && MOTIVO.lista.length){
      const pend = resPrincipal === "pendente", mod = (RES_ROT[vari.resultado] || "").replace(/ \(.*/, "").toLowerCase();
      h += `<div class="juizo${pend ? "" : " leve"}"><b>${pend ? "Conclusão a definir: o gerador não presumiu o resultado" : "Pontos do caso que pedem conferência"}</b><ul>${MOTIVO.lista.map(x => `<li>${escH(x)}</li>`).join("")}</ul>`
        + (pend ? `<div class="bts">${vari.id === "__livre__" ? `<button type="button" class="sec mini" data-r="sem_conflito_ressalvas">Sem conflito, com ressalvas</button>` : `<button type="button" class="sec mini" data-r="${vari.resultado}">Manter a do modelo: ${escH(mod)}</button>`} ${vari.resultado === "conflito" ? "" : '<button type="button" class="sec mini" data-r="conflito">Há conflito</button> '}<button type="button" class="sec mini" data-r="complementar">Pedir complementação</button></div>` : "") + "</div>";
    }
  }
  if (vari && !porItemAtivo() && resPrincipal === "pendente") h += htmlLogica(logica(textoPrincipal()), "p");
  if (box.innerHTML_ === h) return; box.innerHTML_ = h; box.innerHTML = h;
  box.querySelectorAll("[data-r]").forEach(b => b.onclick = () => decidir(b.dataset.r));
  box.querySelectorAll("[data-inc]").forEach(b => b.onclick = () => { adicionarExtra(b.dataset.inc, situacaoVedada(b.dataset.inc, $("q2").value) || undefined); desenharSugestoes(); });
  box.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { $("genero").value = b.dataset.g; CASO.trat = "ok"; render(); });
}
/* tratamento: só o que a pessoa escreve de si mesma serve de prova; sem prova, pergunta */
function provaTratamento(resp, bruto){
  if (/^[ \t*•·-]*Servidora (?:h[áa]|lotada|com|desde)(?![a-zà-ÿ])/im.test(bruto)) return "f";
  if (/voc[êe] (?:estaria|est[áa]|ficaria) vinculada(?![a-zà-ÿ])/i.test(bruto)) return "f";   // o SeCI flexiona a pergunta 3
  const t = resp.replace(/(^|[^a-zà-ÿ])(espos[ao]|marido|c[ôo]njuge|filh[oa]|irm[ãa]o?|m[ãa]e|pai|companheir[oa]|amig[oa]|s[óo]ci[oa] d)(?![a-zà-ÿ])[^.;,\n]*/gi, " ");
  const EU = "(?:^|[^a-zà-ÿ])(?:sou|fui|era|serei|seria|estou|estaria|ficaria|fiquei|me tornei)\\s+(?:j[áa]\\s+|tamb[ée]m\\s+|um\\s+|uma\\s+|s[óo]\\s+)?", FIM = "(?![a-zà-ÿ])";
  let f = new RegExp(EU + "(?!(?:jornada|toda|cada|nada|vida|embora|fora|agora|hora|segunda|quarta|pessoa f)" + FIM + ")[a-zà-ÿ]{2,}(?:ada|ida|eira|ora|[áa]ria|[óo]loga|[óo]grafa|[ée]dica|[íi]ndica|cnica|osa|ada-?)" + FIM, "i").test(t) || /eu mesma\b|\bobrigada\b|\bsozinha\b/i.test(t) || tratamentoFem(resp) || /Cargo[^:\n]{0,20}:\s*(AUDITORA|ANALISTA[- ]TRIBUT[ÁA]RIA|T[ÉE]CNICA|ENGENHEIRA)/i.test(bruto);
  let m = new RegExp(EU + "(?!(?:todo|cada|modo|segundo|quando|per[íi]odo|pedido|sentido|estado|mercado|lado|resultado)" + FIM + ")[a-zà-ÿ]{2,}(?:ado|ido|eiro|[áa]rio|[óo]logo|[óo]grafo|[ée]dico|[íi]ndico|cnico|oso|[^aeiou]or|dor|tor)" + FIM, "i").test(t) || /eu mesmo\b|\bobrigado\b|\bsozinho\b/i.test(t);
  // "como professora", "ser síndica": vale a profissão, não o particípio ("a empresa pode ser chamada")
  const pap = (fim) => new RegExp("(?:^|[^a-zà-ÿ])(?:como|ser)\\s+(?:um\\s+|uma\\s+)?[a-zà-ÿ]{2,}(?:" + fim + ")" + FIM, "i").test(t);
  f = f || pap("eira|[td]ora|sora|[áa]ria|[óo]loga|[óo]grafa|[ée]dica|[íi]ndica|cnica"); m = m || pap("eiro|[td]or|sor|[áa]rio|[óo]logo|[óo]grafo|[ée]dico|[íi]ndico|cnico");
  const vin = fim => new RegExp("[:–-][ \\t]*(?:" + fim + ")" + FIM, "i").test($("q3").value);   // "CNPJ ...: professora convidada"
  f = f || vin("s[óo]cia|professora|pesquisadora|consultora|investidora"); m = m || vin("s[óo]cio|professor|pesquisador|consultor|investidor");
  return f && !m ? "f" : m && !f ? "m" : "?";
}
