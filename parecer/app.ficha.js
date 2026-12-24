/* ---------- ficha do pedido: o Copilot separa os fatos ANTES da análise; o parecerista confere; as regras do gerador analisam a ficha ----------
   d = rascunho lido do Copilot (editável na tela); u = ficha confirmada, usada na análise. O relatório do parecer usa sempre o formulário original. */
const FICHA = {d: null, u: null};
// códigos pouco claros sozinhos: explicação curta que vai no prompt quando os nomes completos não cabem
const DICA_CAT = {fotografia: "e música, artes", servicos_pessoais: "ofícios, reparos, cuidados, beleza", procuracao_orgaos: "representar terceiros ou redigir recurso/defesa", conselho_administracao: "ou diretoria", contabilidade: "ou consultoria tributária", tecnico_esportivo: "ou árbitro", presentes_hospitalidade: "receber viagem, brinde"};
const TEMAS_FICHA = JUIZO.temas.map(t => t.nome), TRI = {sim: "sim", nao: "não", nao_informado: "não informado"};
const fichaLimpa = t => String(t || "").replace(/\s+/g, " ").replace(/(^|[\s;:,.])\(?[a-z\d]{1,2}\)\s+/gi, "$1").replace(/[;,.\s]+$/, "").replace(/-me\b/g, "-se").trim();
/* texto que a análise lê: a ficha confirmada ou, sem ela, a resposta do formulário */
function base(i){
  const u = FICHA.u; if (!u) return $("q" + i) ? $("q" + i).value : "";
  if (i === 2) return u.ats.length > 1 ? u.ats.map((a, k) => a.letra + ") " + a.desc).join(";\n") : u.ats[0].desc;
  if (i === 3) return u.ats.map(a => a.papel).filter(Boolean).join("; ");
  if (i === 6) return [u.func.desc, ...u.func.assuntos].join("; ");
  return $("q" + i).value;
}
const itensDoPedido = () => FICHA.u ? (FICHA.u.ats.length > 1 ? FICHA.u.ats.map(a => ({letra: a.letra, rot: a.desc})) : []) : extrairItens($("q2") ? $("q2").value : "");
const fichaDe = texto => { const u = FICHA.u; if (!u) return null; const n = norm(texto).trim(); return u.ats.find(a => norm(a.desc) === n) || (u.ats.length === 1 && n === norm(base(2)).trim() ? u.ats[0] : null); };
const fichaTexto = t => { const f = fichaDe(t); return f ? [f.desc, f.papel && "como " + f.papel, f.quem && "para " + f.quem, f.detalhes].filter(Boolean).join("; ") : t; };
const sigRespostas = () => [2, 3, 4, 6, 7, 8].map(i => $("q" + i).value.trim()).join("|");
/* razões de cautela a partir dos fatos da ficha; os dois lados do cruzamento usam a mesma lista de assuntos */
function riscosFicha(f, id){
  const u = FICHA.u, l = [], leves = [];
  const t = soPretensao(fichaTexto(f.desc)), tc = soPretensao([f.desc, f.papel, f.quem].filter(Boolean).join("; ")), fu = semNegacao(base(6));
  for (const x of JR.t){ if (x.exceto.includes(id)) continue; if ((f.assuntos.includes(x.nome) && u.func.assuntos.includes(x.nome)) || (x.a.test(tc) && x.f.test(fu))) l.push(`A atividade e a função atual tratam do mesmo assunto: ${x.nome}. Avalie os incisos I, II e III do art. 5º.`); }
  if (f.rfb === "sim") l.push("A pessoa ou empresa com quem o servidor se relacionará tem ligação com a RFB (ficha). Avalie os incisos II e VII.");
  const permitido = id === "curatela" || (id === "procuracao_orgaos" && situacaoVedada(id, f.desc) === "beneficio_previdenciario_parente");   // representação que a lei admite: o próprio modelo trata
  if (f.orgao === "sim" && !permitido) l.push("A atividade envolve atuar perante órgão público em nome de outra pessoa (ficha). Avalie o inciso IV.");
  if (f.decide === "sim") l.push("O servidor decide sobre a pessoa ou empresa do pedido (ficha). Avalie o inciso II.");
  else if (f.decide !== "nao" && /^\s*[“"]?sim\b/i.test($("q8").value)) leves.push("O servidor declarou poder decisório (pergunta 8). Verifique se ele alcança a pessoa ou empresa do pedido (inciso II).");
  const o = orientaParticulares(t); if (o) l.push(o);
  l.leves = leves; return l;
}
function fichaPrompt(anexo, limite){
  const cats = c => MODELOS.filter(m => m.id !== "generico").map(m => c ? `${m.id} (${m.nome})` : m.id + (DICA_CAT[m.id] ? ` (${DICA_CAT[m.id]})` : "")).join("; ");
  const corpo = c => `Você prepara a ficha de um pedido de servidor da Receita Federal sobre atividade privada (Lei nº 12.813/2013). Só organize os FATOS. Não diga se há conflito.
${anexo ? "O pedido está no arquivo anexo (formulário SeCI). Se não houver anexo legível, responda apenas: SEM ANEXO." : "O pedido está no fim desta mensagem."}
Responda só com este JSON:
{"servidor":{"nome":"","matricula":"","cargo":"","unidade":"","tratamento":"o servidor|a servidora|nao_informado"},"tipo":"consulta|autorizacao",
${anexo ? '"respostas":{"1":"cópia literal da resposta à pergunta 1","2":"...","3":"","4":"","5":"","6":"","7":"","8":"","9":""},\n' : ""}"atividades":[{"descricao":"verbo no infinitivo, até 150 caracteres","nome":"como o parecer citará a atividade depois de 'exercício da atividade de': substantivo, sem horário nem valor, até 80 caracteres. Ex.: aulas particulares de matemática; conselheiro fiscal de cooperativa","categoria":"id da lista","papel":"autônomo, empregado, sócio sem gerência, administrador, voluntário...","para_quem":"","relacao_com_rfb":"sim|nao|nao_informado","perante_orgao_publico":"sim|nao|nao_informado","decide_sobre_essa_pessoa":"sim|nao|nao_informado","assuntos":[],"detalhes":"remuneração, gerência, tema, público, frequência","relacao_com_a_funcao":"","interesse_na_rfb":"","alegacao":"","trecho":"cópia literal"}],
"funcao":{"descricao":"o que faz hoje na lotação","atua":"completa 'o servidor atua ...'. Ex.: na conferência de bagagens, com acesso a dados de viajantes","assuntos":[],"trecho":"cópia literal"},
"faltam":["informação ausente que mudaria a análise"],"ignorar":[{"trecho":"cópia literal","motivo":"passada|de parente|negada|contexto"}],"termos_busca":["até 8 termos, com sinônimos"]}
Regras:
1. Uma entrada para cada atividade que o servidor PRETENDE exercer ou situação sobre a qual pergunta, mesmo que venham na mesma frase. Etapas do mesmo trabalho são uma só atividade, salvo quando uma delas é feita perante órgão público ou tem outro papel (ex.: ser sócio e fazer a contabilidade são duas). Se o pedido já separa em a), b), c), use uma entrada por letra; cursos, palestras e textos da mesma letra ficam juntos. As perguntas finais ("se posso...") não criam entrada quando tratam do que já foi descrito.
2. Atividade passada, de parente, negada ou simples contexto vai em "ignorar".
3. Não deduza. O que o pedido não diz é "nao_informado" ou vai em "faltam".
4. relacao_com_rfb: "sim" só se quem contrata, paga ou é atendido tem contrato, processo, fiscalização, habilitação ou outro interesse em curso na Receita, ou é acompanhado pela unidade do servidor. Ser apenas contribuinte é "nao". Clientes futuros: "sim" se o pedido diz que são controlados, habilitados ou têm processo na Receita; se só "podem" ter, "nao_informado". Se o servidor for sócio ou contratado de uma empresa, considere também os clientes dela.
4-A. decide_sobre_essa_pessoa: "sim" também quando a resposta à pergunta 8 diz que a função alcança o tipo de cliente descrito.
5. perante_orgao_publico: "sim" só se o servidor vai representar alguém, protocolar, acompanhar processo ou tratar de interesse de terceiro em órgão público.
6. assuntos: só nomes da lista ASSUNTOS, pelo conteúdo do trabalho e não por palavra solta. Vazio se nenhum servir.
7. categoria: a que descreve o que será feito. Se nenhuma descrever, "nenhuma". Se o pedido não diz qual é a atividade, "vaga".
8. trecho: 4 a 25 palavras copiadas exatamente do pedido.
9. Estas frases vão para o parecer: formais, em terceira pessoa, até 260 caracteres, só com fatos do pedido, sem opinião nem lei. Sem o fato, "".
- relacao_com_a_funcao: o que liga a atividade à função. Ex.: "O servidor faz contagens de estoque em fiscalizações, a mesma matéria do serviço"
- interesse_na_rfb: "O atacadista está sob fiscalização da equipe do servidor"
- alegacao: argumento do servidor, para completar "a alegação de que ...": "a mensagem é educativa"
ASSUNTOS: ${TEMAS_FICHA.join("; ")}
CATEGORIAS: ${cats(c)}`;
  const ped = anexo ? "" : "\n\n=== PEDIDO ===\n" + [`Nome: ${$("nome").value.trim() || "não lido"}`, `Matrícula: ${$("matricula").value.trim() || "não lida"}`, `Cargo: ${dados().cargo || "não lido"}`, `Unidade: ${$("unidade").value.trim() || "não lida"}`].join("\n") + "\n"
    + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [i, $("q" + i).value.trim()]).filter(x => x[1]).map(([i, r]) => `${i} - ${SECI[i - 1].replace(/ Se sim.*$/, "").slice(0, 110)}\n${r}`).join("\n");
  const cheio = corpo(true) + ped; return limite >= 20000 || cheio.length <= limite ? cheio : corpo(false) + ped;
}
/* lê o JSON do Copilot (com ou sem texto em volta, com aspas curvas) */
function jsonDoCopilot(t){
  const m = String(t || "").match(/\{[\s\S]*\}/); if (!m) return null;
  for (const x of [m[0], m[0].replace(/[“”]/g, '"'), m[0].replace(/,\s*([}\]])/g, "$1")]) try { return JSON.parse(x); } catch(e){}
  return null;
}
const soLetras = t => norm(String(t || "")).replace(/[^a-z0-9]+/g, " ").trim();
function lerFicha(dado, transcrito){
  const tri = v => ({sim: "sim", nao: "nao"}[norm(String(v || "")).trim()] || "nao_informado"), txt = (v, n) => fichaLimpa(typeof v === "string" ? v.replace(/【[^】]*】/g, "") : "").slice(0, n || 400), lista = v => Array.isArray(v) ? v : [];
  const naoInf = t => /^(nao[ _]informad[oa]|n\/a|-|nenhum[a]?)$/.test(norm(t)) ? "" : t;
  const frase = v => { const t = naoInf(txt(v, 320)).replace(/[.;\s]+$/, ""); return /conflito de interesse|\bart(igo|\.)|\binciso\b|\blei n/i.test(t) ? "" : t; };   // só fatos: opinião ou lei citada pelo Copilot não entra no parecer
  const temas = v => [...new Set(lista(v).map(x => TEMAS_FICHA.find(t => norm(t) === norm(String(x)).trim())).filter(Boolean))], ids = new Set(MODELOS.map(m => m.id));
  const tudo = " " + soLetras([1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => $("q" + i).value).join(" ")) + " ";
  const existe = t => { const ps = String(t || "").split(/\[?(?:\.\.\.|…)\]?/).map(soLetras).filter(p => p.length > 3); return ps.length > 0 && ps.every(p => tudo.includes(p)); };
  const ats = lista(dado.atividades).slice(0, 8).map(a => {
    const c = norm(String(a.categoria || "")).split(/[\s(]/)[0], tr = String(a.trecho || "").trim();
    return {desc: txt(a.descricao, 200), nome: naoInf(txt(a.nome, 110)), nexo: frase(a.relacao_com_a_funcao), interesse: frase(a.interesse_na_rfb), alegacao: frase(a.alegacao).replace(/^(?:em que pese a alega[çc][ãa]o de )?que /i, ""), cat: c === "vaga" ? "vaga" : ids.has(c) && c !== "generico" ? c : "", papel: naoInf(txt(a.papel, 120)), quem: naoInf(txt(a.para_quem, 160)), rfb: tri(a.relacao_com_rfb), orgao: tri(a.perante_orgao_publico), decide: tri(a.decide_sobre_essa_pessoa), assuntos: temas(a.assuntos), detalhes: naoInf(txt(a.detalhes, 400)), trecho: tr, achou: existe(tr)};
  }).filter(a => a.desc);
  for (const a of ats) if (!a.cat){ const n = nucleos(a.desc)[0]; if (n){ a.cat = n.id; a.regra = true; } }   // o Copilot não achou o tipo: o gerador propõe, o parecerista confere
  if (!ats.length) return null;
  const f = dado.funcao || {}, ft = String(f.trecho || "").trim();
  return {ats, func: {desc: txt(f.descricao, 400), atua: frase(f.atua).replace(/^(?:[oa] servidora? )?atua /i, ""), assuntos: temas(f.assuntos), trecho: ft, achou: existe(ft)}, faltam: lista(dado.faltam).map(x => txt(x, 200)).filter(Boolean).slice(0, 8), ignorar: lista(dado.ignorar).map(x => ({trecho: txt(x && x.trecho, 200), motivo: txt(x && x.motivo, 60)})).filter(x => x.trecho).slice(0, 8),
    termos: lista(dado.termos_busca).map(x => txt(x, 60)).filter(Boolean).slice(0, 10), trat: {"o servidor": "m", "a servidora": "f"}[norm(String((dado.servidor || {}).tratamento || "")).trim()] || "", transcrito: !!transcrito, sig: sigRespostas()};
}
const fichaMsg = (t, erro) => { $("fichaMsg").innerHTML = t ? `<span class="${erro ? "ai-erro" : "ai-ok"}">${escH(t)}</span>` : ""; };
$("fichaLer").onclick = () => {
  const bruto = $("fichaResp").value.trim(); if (!bruto){ fichaMsg("Cole a resposta do Copilot.", true); return; }
  if (/^\W*SEM ANEXO\W*$/i.test(bruto)){ fichaMsg("O Copilot não conseguiu ler o anexo. Anexe o formulário na conversa e envie o prompt de novo.", true); return; }
  const dado = jsonDoCopilot(bruto); if (!dado){ fichaMsg("Não encontrei a ficha na resposta. Copie a resposta inteira, do primeiro { ao último }.", true); return; }
  const s = dado.servidor || {}, mat = String(s.matricula || "").replace(/\D/g, ""), aqui = $("matricula").value.replace(/\D/g, "");
  if (mat && aqui && mat.replace(/^0+/, "") !== aqui.replace(/^0+/, "")){ fichaMsg("A matrícula da ficha é diferente da matrícula deste caso. Clique em “Nova análise” se for outro servidor.", true); return; }
  let transcrito = false; const r = dado.respostas || {};
  if (!respostas() && Object.values(r).some(x => String(x || "").trim())){   // o gerador não tinha o formulário: usa a transcrição do Copilot
    transcrito = true; iniciarTempo(); const cab = `Nome Completo: ${s.nome || ""}\nMatrícula: ${s.matricula || ""}\nCargo emprego: ${s.cargo || ""}\n`;
    for (let i = 1; i <= 9; i++) $("q" + i).value = String(r[i] || r["q" + i] || "").trim();
    CASO.texto = cab + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `${i} - ${SECI[i - 1]}\n${$("q" + i).value}`).join("\n"); $("consulta").value = CASO.texto; extrairDados(cab);
    if (s.unidade && !$("unidade").value.trim() && !/nao.informad/.test(norm(s.unidade))) $("unidade").value = String(s.unidade).trim();
    if (/^(consulta|autorizacao)$/.test(norm(String(dado.tipo || "")))){ $("tipo").value = norm(dado.tipo) === "consulta" ? "consulta" : "pedido"; $("tipo").onchange(); }
    const g = provaTratamento(respostas(), cab); CASO.trat = g === "?" ? "?" : "ok"; if (g !== "?") $("genero").value = g; $("servBox").open = !$("nome").value.trim(); avisos();
  }
  if (!respostas()){ fichaMsg("O gerador ainda não tem o pedido. Envie o formulário acima ou use o prompt para anexar o arquivo, que devolve também as respostas.", true); return; }
  const d = lerFicha(dado, transcrito); if (!d){ fichaMsg("A resposta não trouxe nenhuma atividade. Peça ao Copilot para refazer a ficha.", true); return; }
  FICHA.d = d; fichaMsg(`Ficha lida: ${d.ats.length} atividade(s). Confira, corrija o que precisar e clique em “Usar na análise”.`); desenharFicha(); render(); agendar();
};
function desenharFicha(){
  const d = FICHA.d, box = $("fichaCard"); if (!d){ box.innerHTML = ""; return; }
  const sel = (k, c, v) => `<select data-c="${c}" data-k="${k}">${Object.entries(TRI).map(([x, r]) => `<option value="${x}"${x === v ? " selected" : ""}>${r}</option>`).join("")}</select>`;
  const cats = v => `<option value="">nenhuma da lista</option><option value="vaga"${v === "vaga" ? " selected" : ""}>o pedido não diz qual é</option>` + MODELOS.filter(m => m.id !== "generico").map(m => [m.id, m.nome]).sort((a, b) => a[1].localeCompare(b[1])).map(([i, n]) => `<option value="${i}"${i === v ? " selected" : ""}>${escH(n)}</option>`).join("");
  const tre = (t, ok) => t ? `<p class="hint">Trecho: “${escH(t)}”</p>${ok ? "" : '<p class="aviso">Este trecho não foi encontrado no formulário. Confira se a informação existe.</p>'}` : '<p class="aviso">O Copilot não indicou o trecho do pedido. Confira a informação.</p>';
  const resumo = a => [a.papel, a.quem && "para " + a.quem, "interesse na RFB: " + TRI[a.rfb], "perante órgão público: " + TRI[a.orgao], "servidor decide sobre a pessoa: " + TRI[a.decide], a.assuntos.length && "assuntos: " + a.assuntos.join(", "), a.detalhes].filter(Boolean).join(" · ");
  const ass = (k, l) => l.length ? `<div class="chips">${l.map(x => `<button type="button" class="chip" data-tira="${k}" data-x="${escH(x)}" title="Retirar este assunto">${escH(x)} ✕</button>`).join("")}</div>` : '<p class="hint">Nenhum assunto da lista.</p>';
  box.innerHTML = `<div class="extra"><b>Ficha do pedido</b> <span class="badge ${FICHA.u ? "b-sem_conflito" : "b-outro"}">${FICHA.u ? "em uso na análise" : "aguardando sua conferência"}</span>`
    + (d.transcrito ? '<p class="aviso">As respostas do formulário foram copiadas pelo Copilot. Compare com o original antes de assinar: elas vão para o relatório do parecer.</p>' : "")
    + d.ats.map((a, k) => `<div class="fat"><label>Atividade ${k + 1}</label><textarea rows="2" data-c="desc" data-k="${k}">${escH(a.desc)}</textarea><label>Nome no parecer (“o exercício da atividade de …”)</label><input type="text" data-c="nome" data-k="${k}" value="${escH(a.nome || "")}" placeholder="${escH(nominal(a.desc || ""))}"><label>Tipo de atividade</label><select data-c="cat" data-k="${k}">${cats(a.cat)}</select>
      ${a.regra ? '<p class="aviso">Tipo proposto pelo gerador, porque o Copilot não encontrou um na lista. Confira.</p>' : a.cat ? "" : '<p class="aviso">Sem tipo na lista: a análise será redigida por você, ou escolha um tipo acima.</p>'}<p class="hint resumo">${escH(resumo(a))}</p>${a.achou ? "" : tre(a.trecho, false)}
      <details${a.cat && a.desc ? "" : " open"}><summary class="hint">Ver o trecho e corrigir os fatos</summary><label>Papel</label><input type="text" data-c="papel" data-k="${k}" value="${escH(a.papel)}" placeholder="não informado"><label>Para quem</label><input type="text" data-c="quem" data-k="${k}" value="${escH(a.quem)}" placeholder="não informado">
      <div class="tri"><div><label>Tem interesse na RFB?</label>${sel(k, "rfb", a.rfb)}</div><div><label>Atua perante órgão?</label>${sel(k, "orgao", a.orgao)}</div><div><label>Servidor decide sobre ela?</label>${sel(k, "decide", a.decide)}</div></div>
      <label>Relação com a função (vai para o parecer)</label><textarea rows="2" data-c="nexo" data-k="${k}">${escH(a.nexo || "")}</textarea><label>Interesse na RFB (vai para o parecer, se houver ligação)</label><textarea rows="2" data-c="interesse" data-k="${k}">${escH(a.interesse || "")}</textarea><label>Em que pese a alegação de que… (vai para o parecer)</label><textarea rows="2" data-c="alegacao" data-k="${k}">${escH(a.alegacao || "")}</textarea><label>Outros fatos</label><textarea rows="2" data-c="detalhes" data-k="${k}">${escH(a.detalhes)}</textarea><label>Assuntos</label>${ass(k, a.assuntos)}${a.achou ? tre(a.trecho, true) : ""}</details>${d.ats.length > 1 ? `<button type="button" class="lk" data-del="${k}">Retirar esta atividade</button>` : ""}</div>`).join("")
    + `<div class="fat"><label>Função atual do servidor</label><textarea rows="2" data-c="func">${escH(d.func.desc)}</textarea><label>No parecer: “o servidor atua …”</label><textarea rows="2" data-c="atua">${escH(d.func.atua || "")}</textarea><label>Assuntos</label>${ass("f", d.func.assuntos)}${tre(d.func.trecho, d.func.achou)}</div>`
    + (d.faltam.length ? `<label>O pedido não informa</label><ul class="hint">${d.faltam.map(x => `<li>${escH(x)}</li>`).join("")}</ul>` : "")
    + (d.ignorar.length ? `<label>Deixado de fora da análise</label><ul class="hint">${d.ignorar.map(x => `<li>“${escH(x.trecho)}”${x.motivo ? " (" + escH(x.motivo) + ")" : ""}</li>`).join("")}</ul>` : "")
    + `<div class="links"><button type="button" id="fichaUsar">${FICHA.u ? "Atualizar a análise" : "Usar na análise"}</button><button type="button" class="sec" id="fichaDescartar">Descartar ficha</button></div></div>`;
  box.querySelectorAll("[data-c]").forEach(e => e.onchange = () => { const c = e.dataset.c; if (c === "func") d.func.desc = fichaLimpa(e.value); else if (c === "atua") d.func.atua = fichaLimpa(e.value); else { const a = d.ats[+e.dataset.k]; a[c] = e.tagName === "SELECT" ? e.value : fichaLimpa(e.value); const r = e.closest(".fat").querySelector("p.resumo"); if (c === "cat") a.regra = false; if (r) r.textContent = resumo(a); } if (FICHA.u) fichaMsg("Ficha alterada. Clique em “Atualizar a análise”."); agendar(); });
  box.querySelectorAll("[data-tira]").forEach(b => b.onclick = () => { const o = b.dataset.tira === "f" ? d.func : d.ats[+b.dataset.tira]; o.assuntos = o.assuntos.filter(x => x !== b.dataset.x); if (FICHA.u) fichaMsg("Ficha alterada. Clique em “Atualizar a análise”."); desenharFicha(); agendar(); });
  box.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { d.ats.splice(+b.dataset.del, 1); if (FICHA.u) fichaMsg("Ficha alterada. Clique em “Atualizar a análise”."); desenharFicha(); agendar(); });
  $("fichaUsar").onclick = usarFicha; $("fichaDescartar").onclick = () => { limparFicha(); LOC.termos = []; analisarDeNovo(); fichaMsg("Ficha descartada; a análise voltou a ler o formulário."); };
}
function analisarDeNovo(){ itensSig = ""; juizoSig = ""; extras.length = 0; for (const k of Object.keys(AUTO)) if (valoresCampos[k] === AUTO[k]) { delete valoresCampos[k]; delete AUTO[k]; } const b = CASO.base; CASO.base = false; if (respostas()) identificar(); CASO.base = b; locMostrar(); }
function usarFicha(){
  const d = FICHA.d; if (!d || d.ats.some(a => !a.desc)){ fichaMsg("Descreva cada atividade antes de usar a ficha.", true); return; }
  const raw = extrairItens($("q2").value), u = JSON.parse(JSON.stringify(d)), mesma = raw.length === u.ats.length; u.ats.forEach((a, k) => a.letra = mesma ? raw[k].letra : String.fromCharCode(97 + k)); u.sig = sigRespostas(); FICHA.u = u;
  LOC.termos = u.termos.slice(); if (u.trat && CASO.trat === "?"){ $("genero").value = u.trat; CASO.trat = "ok"; }
  itensPedido = []; analisarDeNovo();
  for (const i of itensPedido) if (i.outra){ const [a, v] = i.outra.split("/"); adicionarExtra(a, v); }   // a ficha já foi conferida: cada atividade entra com os seus fundamentos
  $("fichaDica").innerHTML = ""; desenharFicha(); desenharSugestoes(); render(); fichaMsg("Ficha em uso. Siga para a atividade e a situação no passo 3."); toast("Análise refeita com a ficha."); salvarCaso(true);
}
function limparFicha(){ FICHA.d = null; FICHA.u = null; for (const id of ["fichaResp", "fichaPrompt"]) $(id).value = ""; $("fichaPrompt").style.display = "none"; $("fichaInfo").textContent = ""; fichaMsg(""); desenharFicha(); $("fichaDica").innerHTML = ""; }
/* quando a leitura automática é menos confiável, recomenda a ficha */
function dicaFicha(rec){
  const t = $("q2").value, m = []; if (FICHA.u || !t.trim()){ $("fichaDica").innerHTML = ""; return; }
  if (!rec) m.push("a atividade não foi reconhecida"); if (extrairItens(t).length < 2 && (variasNoTexto(t) || outrasNoTexto(t, partes().map(p => p.a.id)).length)) m.push("o texto parece ter mais de uma atividade"); if (t.length > 700) m.push("o relato é longo");
  $("fichaDica").innerHTML = m.length ? `<div class="juizo leve"><b>Recomendado neste caso: organizar o pedido com o Copilot</b><p>Motivo: ${m.join("; ")}.</p><button type="button" class="sec mini" id="fichaAbrir">Abrir esta etapa</button></div>` : "";
  if ($("fichaAbrir")) $("fichaAbrir").onclick = () => { $("fichaBox").open = true; $("fichaBox").scrollIntoView({behavior: "smooth", block: "start"}); };
}
async function gerarFichaPrompt(anexo){
  if (!anexo && !respostas()){ fichaMsg("O gerador ainda não tem o texto do pedido. Envie o formulário acima ou use o prompt para anexar o arquivo no Copilot.", true); return; }
  const lim = Math.max(2000, parseInt($("locLimite").value, 10) || 7500), p = fichaPrompt(anexo, lim); $("fichaPrompt").value = p; $("fichaPrompt").style.display = "";
  const ok = await copiarTexto(p, $("fichaPrompt")); fichaMsg("");
  $("fichaInfo").textContent = (ok ? "Prompt copiado. " : "Selecione o texto abaixo e copie (Ctrl+C). ") + (anexo ? "No Copilot, anexe o formulário do servidor e cole o prompt." : "Cole no Copilot e traga a resposta.") + (p.length > lim ? ` O prompt tem ${p.length} caracteres e pode não caber (limite configurado: ${lim}). Nesse caso, use o prompt para anexar o arquivo.` : "");
}
$("fichaPrTexto").onclick = () => gerarFichaPrompt(false); $("fichaPrAnexo").onclick = () => gerarFichaPrompt(true);
