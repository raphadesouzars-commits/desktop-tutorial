/* ========== versão 2: casos guardados, desfazer, campos pendentes, edição na prévia, favoritos e tempos ==========
   Tudo fica no localStorage deste navegador, com o prefixo "aici2:"; nada é enviado. */
const VERSAO = {n: "2.0", data: "24/12/2026"};   // número de distribuição à equipe; as versões 2.1 a 2.8 do LEIA-ME são internas
const PRE = "aici2:", DIA = 86400000;
const guarda = {   // o localStorage pode faltar (navegação privada, política da máquina, espaço cheio)
  ler(k, padrao){ try { const s = localStorage.getItem(PRE + k); return s === null ? padrao : JSON.parse(s); } catch(e){ return padrao; } },
  por(k, v){ try { localStorage.setItem(PRE + k, JSON.stringify(v)); return true; } catch(e){ return false; } },
  tirar(k){ try { localStorage.removeItem(PRE + k); } catch(e){} },
  chaves(p){ try { return Object.keys(localStorage).filter(k => k.startsWith(PRE + p)).map(k => k.slice(PRE.length)); } catch(e){ return []; } }
};
let toastT = null;
function toast(txt, acao, fn){
  const t = $("toast"); t.textContent = txt;
  if (acao){ const b = document.createElement("a"); b.textContent = acao; b.tabIndex = 0; b.setAttribute("role", "button"); b.onclick = () => { t.classList.remove("on"); fn(); }; t.appendChild(b); }
  t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), acao ? 9000 : 4500);
}
// links sem href funcionam também pelo teclado
document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches('a[role="button"], .pchip')){ e.preventDefault(); e.target.click(); } });

/* ---------- favoritos ---------- */
const favoritos = () => guarda.ler("favoritos", []);
function alternarFavorito(k){ const f = favoritos(), i = f.indexOf(k); i < 0 ? f.push(k) : f.splice(i, 1); if (!guarda.por("favoritos", f)) toast("Este navegador não permite guardar favoritos."); }

/* ---------- caso atual: retrato completo do que foi preenchido ---------- */
const idNovo = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
let CASO = {id: idNovo(), inicio: 0, ult: 0, ativo: 0, gerado: "", sugerida: "", sugVar: ""};
let esquecido = false, restaurando = false, estadoWord = "", ultSalvo = "";   // retrato do último Word gerado e do último estado guardado
const EDICOES = new Map();   // parágrafos editados na prévia: id do parágrafo -> {orig, t}; t vazio = parágrafo retirado
let ementaDe = "";           // modelo para o qual a ementa foi editada
const chaveModelo = () => vari ? partes().map(p => p.a.id + "/" + p.v.id + "/" + p.v.resultado).join("+") + (porItemAtivo() ? "|" + itensPedido.map(i => i.letra + i.res).join(",") : "") : "";
const E_VAL = ["consulta","numero","data","processo","nome","cargoSel","cargoTxt","cargoSig","genero","matricula","unidade","equipe","compromissos","cidade","protocoloSeci","tipo","q1","q2","q3","q4","q5","q6","q7","q8","q9"];
const E_CHK = ["converter","incluirEnc","termo","resumo","novaConsulta", ...ROMANOS.map((_, i) => "inc" + i), ...DEVERES.map((_, j) => "dev" + j)];
function temConteudo(){ return !!atv || E_VAL.some(id => !["data","cargoSel","genero","tipo","cidade"].includes(id) && $(id).value.trim()); }
function capturar(){
  const v = {}, c = {}; E_VAL.forEach(id => v[id] = $(id).value); E_CHK.forEach(id => c[id] = $(id).checked);
  return {v, c, atv: atv ? atv.id : "", vari: vari ? vari.id : "", res: resPrincipal, dec: DECIDIDO, auto: AUTO_ATV, seg: ATV_SEGURA, rot: rotPrincipal, extras: extras.map(e => ({a: e.a.id, v: e.v.id, res: e.res, rot: e.rot})),
    campos: {...valoresCampos}, opc: {...valoresOpc}, citados: [...citados].sort(), itens: itensPedido.map(i => ({...i})), porItem: $("porItem") ? $("porItem").checked : true,
    ementa: ementaEditada ? $("ementaTxt").value : null, ementaDe, ed: [...EDICOES], fund: fundExterno, ficha: FICHA.d ? {d: FICHA.d, u: FICHA.u} : null, logica: LOGICA.uso, cgu: citadosOutros(), termos: LOC.termos, aplicado: LOC.aplicado, info: $("arqInfo").innerHTML};
}
function aplicarEstado(e, mesmoCaso){
  restaurando = true;
  try { aplicarEstado0(e, mesmoCaso); } finally { restaurando = false; }
}
function aplicarEstado0(e, mesmoCaso){
  if (ED) terminarEdicao(false, true);
  E_VAL.forEach(id => { if (e.v[id] !== undefined) $(id).value = e.v[id]; });
  $("cargoOutro").style.display = $("cargoSel").value === "outro" ? "" : "none"; $("lblConv").style.display = $("tipo").value === "consulta" ? "" : "none";
  for (const [o, n] of [[valoresCampos, e.campos], [valoresOpc, e.opc]]){ for (const k in o) delete o[k]; Object.assign(o, n || {}); }
  juntarCitados(e.cgu); citados.clear(); (e.citados || []).forEach(n => citados.add(n));
  EDICOES.clear(); (e.ed || []).forEach(([k, x]) => EDICOES.set(k, x));
  if (!mesmoCaso) limparCopilot(); fundExterno = e.fund || null; LOGICA.uso = e.logica || []; FICHA.d = e.ficha ? e.ficha.d : null; FICHA.u = e.ficha ? e.ficha.u : null; LOC.termos = e.termos || []; LOC.aplicado = e.aplicado || null;
  atv = MODELOS.find(m => m.id === e.atv) || null; vari = atv ? atv.variantes.find(v => v.id === e.vari) || atv.variantes[0] : null; verTodasVar = false;
  if (e.vari && (!vari || vari.id !== e.vari)) toast("A situação usada neste caso não existe mais nesta versão; confira a escolha.");
  resPrincipal = e.res || ""; rotPrincipal = e.rot || null;
  extras.length = 0; (e.extras || []).forEach(x => { const a = MODELOS.find(m => m.id === x.a); if (a) extras.push({a, v: a.variantes.find(v => v.id === x.v) || a.variantes[0], res: x.res, rot: x.rot}); });
  itensPedido = (e.itens || []).map(i => ({...i})); itensSig = sigItens(); DECIDIDO = e.dec !== undefined ? e.dec : true; AUTO_ATV = !!e.auto; ATV_SEGURA = e.seg !== false; juizoSig = ""; { const r = resPrincipal, dd = DECIDIDO; DECIDIDO = true; julgarPrincipal(); resPrincipal = r; DECIDIDO = dd; juizoSig = sigJuizo(); }
  montarItens(); if ($("porItem")) $("porItem").checked = e.porItem !== false;
  const ef = vari ? resEf() : []; sigRes = [...new Set(ef)].sort().join(",");
  $("lblTermo").style.display = ef.some(r => r.startsWith("sem_")) ? "" : "none";
  E_CHK.forEach(id => { if (e.c[id] !== undefined) $(id).checked = e.c[id]; });
  ementaEditada = e.ementa !== null && e.ementa !== undefined; if (ementaEditada) $("ementaTxt").value = e.ementa; ementaDe = e.ementaDe || "";
  $("arqInfo").innerHTML = e.info || "";
  if (atv) melhorVariante(atv);
  $("descAtv").textContent = atv ? atv.descricao : ""; $("varBox").style.display = atv ? "" : "none"; $("trocarBox").open = !atv; $("servBox").open = !$("nome").value.trim();
  desenharFicha(); $("fichaDica").innerHTML = ""; listarAtividades(); desenharSugestoes(); desenharVariantes(); montarOvr(); if ($("ovrSel")) $("ovrSel").value = resPrincipal; montarExtras(); montarCampos(); locMostrar(); avisos(); render();
}

/* ---------- guardar e reabrir ---------- */
const prazoDias = () => { const p = guarda.ler("prazo", 15); return [0, 7, 15, 30, 90].includes(p) ? p : 15; };
function salvarCaso(forcar){   // devolve true só se está mesmo guardado
  if (!iniciado || apagando || !temConteudo()) return false;
  if (!prazoDias()){ $("salvo").textContent = "Este caso não está sendo guardado"; return false; }
  const s = JSON.stringify(capturar()), la = guarda.ler("caso:" + CASO.id, null);
  if (s === ultSalvo && !forcar) return !!la;   // sem mudança não regrava: outra aba pode ter versão mais nova, ou o caso pode ter sido apagado
  if (la && la.em > (CASO.em || 0)){ CASO.id = idNovo(); toast("Este caso foi alterado em outra aba. O que está aqui ficou guardado como cópia, sem apagar a outra versão."); }
  const em = Date.now(), pac = LOC.pacote ? Object.assign({}, LOC.pacote, {completo: ""}) : null, antes = CASO.em; CASO.em = em;
  const ok = guarda.por("caso:" + CASO.id, {em, nome: $("nome").value.trim(), numero: $("numero").value.trim(), atividade: atv ? atv.nome : "", caso: CASO, pacote: pac, estado: JSON.parse(s)});
  if (ok) ultSalvo = s; else CASO.em = antes;
  $("salvo").textContent = ok ? "Guardado às " + new Date().toLocaleTimeString("pt-BR", {hour: "2-digit", minute: "2-digit"}) : "Não foi possível guardar: gere o Word antes de fechar ou apague casos antigos em Meus pareceres";
  contarCasos(); return ok;
}
/* esquece o que está guardado do caso aberto; ele só volta a ser guardado se for alterado de novo */
function naoGuardarAgora(){ esquecido = true; clearTimeout(histT); histT = null; HIST.atual = JSON.stringify(capturar()); ultSalvo = HIST.atual; $("salvo").textContent = "Este caso não está guardado"; }
function listaCasos(){
  return guarda.chaves("caso:").map(k => guarda.ler(k, null)).filter(c => c && c.caso && c.estado).sort((a, b) => b.em - a.em);
}
function limparVencidos(){ const p = prazoDias(); listaCasos().forEach(c => { if (Date.now() - c.em > p * DIA) guarda.tirar("caso:" + c.caso.id); }); }
function contarCasos(){ const n = guarda.chaves("caso:").length; $("nCasos").textContent = n ? "(" + n + ")" : ""; }
function novoCaso(){ CASO = {id: idNovo(), inicio: 0, ult: 0, ativo: 0, gerado: "", sugerida: "", sugVar: ""}; FALTAS.length = 0; estadoWord = ""; ultSalvo = ""; esquecido = false; for (const k in AUTO) delete AUTO[k]; reiniciarHist(); $("salvo").textContent = ""; }
function abrirCaso(id){
  const c = guarda.ler("caso:" + id, null); if (!c){ toast("Este caso não está mais guardado."); return; }
  if (ED) terminarEdicao(true);
  if (id !== CASO.id && temConteudo() && !salvarCaso() && !confirm("O caso atual não está sendo guardado e será perdido. Abrir o outro mesmo assim?")) return;
  CASO = Object.assign({}, c.caso, {ult: Date.now(), em: c.em}); FALTAS.length = 0;
  aplicarEstado(c.estado); reiniciarHist(); ultSalvo = HIST.atual; estadoWord = CASO.gerado && !CASO.alterado ? HIST.atual : ""; $("salvo").textContent = "";
  if (c.pacote && c.pacote.v === 2){ LOC.pacote = c.pacote; $("locPacoteBox").style.display = ""; locMostrarPrompt(); }
  $("avisoRetomar").style.display = "none"; if ($("dlgCasos").open) $("dlgCasos").close();
  window.scrollTo({top: 0}); toast("Caso reaberto.");
}
const quando = ms => new Date(ms).toLocaleString("pt-BR", {day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit"});
function desenharCasos(){
  const f = norm($("buscaCasos").value).trim(), l = listaCasos().filter(c => !f || norm([c.nome, c.numero, c.atividade].join(" ")).includes(f)), box = $("listaCasos");
  $("prazoCasos").value = String(prazoDias());
  box.innerHTML = l.length ? l.map(c => `<div class="caso" data-id="${escH(c.caso.id)}"><div><b>${escH(c.nome || "Sem nome")}</b>${c.numero ? " · nº " + escH(c.numero) : ""} <span class="badge ${c.caso.gerado ? "b-sem_conflito" : "b-outro"}">${c.caso.gerado ? (c.caso.alterado ? "alterado depois do Word" : "Word gerado") : "rascunho"}</span>${c.caso.id === CASO.id ? ' <span class="badge b-outro">aberto agora</span>' : ""}<small>${escH(c.atividade || "sem atividade escolhida")} · ${quando(c.em)}</small></div><button class="sec mini" data-k="abrir">Abrir</button><button class="sec mini" data-k="copia" title="Começa outro parecer com a mesma atividade, situação e opções, sem os dados nem os textos deste servidor">Usar como base</button><button class="sec mini" data-k="apagar">Apagar</button></div>`).join("")
    : `<p class="hint">${f ? "Nada encontrado." : "Nenhum parecer guardado."}</p>`;
  box.querySelectorAll(".caso").forEach(d => d.querySelectorAll("button").forEach(b => b.onclick = () => {
    const id = d.dataset.id;
    if (b.dataset.k === "abrir") abrirCaso(id);
    else if (b.dataset.k === "copia") usarComoBase(id);
    else if (confirm("Apagar este caso deste navegador? Não dá para desfazer.")){ guarda.tirar("caso:" + id); if (id === CASO.id) novaDepoisDeApagar(); contarCasos(); desenharCasos(); }
  }));
}
/* o caso aberto foi apagado: a tela é limpa, para ele não voltar a ser guardado na próxima mudança */
function novaDepoisDeApagar(){ apagando = true; try { novaAnalise(true); } finally { apagando = false; } }
let apagando = false;
/* mesma atividade, situação, trechos opcionais e deveres; nenhum texto digitado, porque pode citar o servidor anterior ou a entidade dele */
function usarComoBase(id){
  const c = guarda.ler("caso:" + id, null); if (!c) return;
  const e = c.estado; if (!novaAnalise(true)) return;
  const limpo0 = capturar();
  aplicarEstado(Object.assign(limpo0, {atv: e.atv, vari: e.vari, res: e.res, extras: (e.extras || []).map(x => ({...x, rot: rotPadrao(MODELOS.find(m => m.id === x.a) || {nome: "atividade"})})), opc: e.opc, citados: e.citados, c: e.c}));
  CASO.base = true; reiniciarHist(); $("dlgCasos").close(); toast("Modelo copiado. Envie o formulário do novo servidor ou preencha os dados.");
}

/* ---------- desfazer e refazer ---------- */
const HIST = {antes: [], depois: [], atual: ""}; let histT = null;
function reiniciarHist(){ clearTimeout(histT); histT = null; HIST.antes = []; HIST.depois = []; HIST.atual = JSON.stringify(capturar()); botoesHist(); }
function botoesHist(){ $("btnDesfazer").disabled = !HIST.antes.length; $("btnRefazer").disabled = !HIST.depois.length; }
function agendar(){ if (!iniciado) return; clearTimeout(histT); histT = setTimeout(registrarEstado, 450); }
function registrarEstado(){
  clearTimeout(histT); histT = null; if (!iniciado) return;
  const s = JSON.stringify(capturar()); if (s === HIST.atual) return;
  esquecido = false;
  HIST.antes.push(HIST.atual); if (HIST.antes.length > 60) HIST.antes.shift(); HIST.depois = []; HIST.atual = s; botoesHist(); if (CASO.gerado) CASO.alterado = s !== estadoWord; salvarCaso();
}
function andar(de, para){
  if (ED) terminarEdicao(true); registrarEstado(); if (!HIST[de].length) return;
  HIST[para].push(HIST.atual); aplicarEstado(JSON.parse(HIST[de].pop()), true);
  clearTimeout(histT); histT = null; HIST.atual = JSON.stringify(capturar()); botoesHist(); if (CASO.gerado) CASO.alterado = HIST.atual !== estadoWord; salvarCaso();
}
$("btnDesfazer").onclick = () => andar("antes", "depois");
$("btnRefazer").onclick = () => andar("depois", "antes");
for (const ev of ["input", "change"]) document.addEventListener(ev, e => { if (!e.target.closest("#dlgCasos, #paneAI")){ iniciarTempo(); agendar(); } });
window.addEventListener("pagehide", () => { if (ED) terminarEdicao(true); registrarEstado(); });
window.addEventListener("beforeunload", e => { if (ED) terminarEdicao(true); registrarEstado(); if (temConteudo() && HIST.atual !== estadoWord && !salvarCaso()){ e.preventDefault(); e.returnValue = ""; } });

/* ---------- quadro "Falta preencher" ---------- */
const ehSig = k => /^sig\d+$/.test(k);
const FALTAS = [];   // {rot, k}: fica na lista depois de preenchido, para o campo não sumir enquanto se digita
function desenharFaltas(rotulos){
  const card = $("cardFaltas"), pedir = [];
  if (vari){
    for (const r of rotulos){ if (chaveRot(r) === "nome do signatario") cfg.sigs.forEach((s, i) => { if (!s.nome) pedir.push({k: "sig" + i, rot: i ? `Nome do ${i + 1}º signatário (${s.funcao || "despacho"})` : "Seu nome, para a assinatura", r}); });
      else if (campoDe(r)) pedir.push({k: chaveRot(r), rot: r, r}); }
    if ($("termo").checked && $("lblTermo").style.display !== "none" && !$("cidade").value.trim()) pedir.push({k: "cidade", rot: "Cidade da assinatura do Termo", r: "cidade"});
  }
  for (const p of pedir) if (!FALTAS.some(f => f.k === p.k)) FALTAS.push(p);
  const alvo = f => ehSig(f.k) ? cfg.sigs[+f.k.slice(3)] : campoDe(f.r);
  for (let i = FALTAS.length - 1; i >= 0; i--) { const a = vari && alvo(FALTAS[i]); if (!a || a.dataset && a.dataset.campo && a.style.display === "none") FALTAS.splice(i, 1); }   // o campo não existe no modelo atual
  card.style.display = FALTAS.length ? "" : "none";
  const box = $("faltasLista"), sig = FALTAS.map(f => f.k + "|" + f.rot).join("~");
  if (box.dataset.sig !== sig || !FALTAS.length){
    box.dataset.sig = sig; box.innerHTML = "";
    FALTAS.forEach((f, i) => {
      const a = alvo(f), sg = ehSig(f.k), d = document.createElement("div"), l = document.createElement("label");
      const c = document.createElement(!sg && /^(TEXTAREA|SELECT)$/.test(a.tagName) ? a.tagName : "input"); if (c.tagName === "SELECT") c.innerHTML = a.innerHTML; else if (c.tagName === "INPUT") c.type = !sg && a.type === "date" ? "date" : "text"; else c.rows = 3;
      const orig = !sg && a.id && document.querySelector(`label[for="${a.id}"]`), t = f.k === "cidade" || sg ? f.rot : orig ? orig.textContent : !sg && a.previousElementSibling && a.previousElementSibling.tagName === "LABEL" ? a.previousElementSibling.textContent : f.rot;
      const itf = f.k.match(/^(conclusao do|fundamento do impedimento,) item (\S+)$/); l.textContent = itf ? (itf[1][0] === "c" ? "Conclusão da atividade " : "Fundamento do impedimento da atividade ") + itf[2] + ")" : f.k === "conclusao da analise" ? "Conclusão deste caso" : f.k === "respostas do formulario seci" ? "O que o servidor pretende fazer (pergunta 2)" : t; c.id = "falta" + i; l.htmlFor = c.id; c.dataset.rot = chaveRot(f.r); c.dataset.k = f.k; if (!sg && a.placeholder) c.placeholder = a.placeholder;
      c.oninput = () => { const x = alvo(f); if (!x) return; if (sg){ x.nome = c.value; salvarCfg(); montarCfg(); render(); } else { x.value = c.value; x.dispatchEvent(new Event(x.tagName === "SELECT" ? "change" : "input", {bubbles: true})); if (f.k === "cidade") salvarUltimos(); } };
      if (!["nº", "processo", "data", "ano", "matricula"].includes(f.k)) d.className = "larga"; d.append(l, c); if (sg && !FALTAS.slice(0, i).some(o => ehSig(o.k))){ const h = document.createElement("p"); h.className = "hint"; h.textContent = "Os nomes dos signatários ficam salvos neste navegador; só são pedidos uma vez."; d.append(h); }
      box.appendChild(d);
    });
  }
  let n = 0;
  box.querySelectorAll("[data-k]").forEach(c => { const f = FALTAS.find(f => f.k === c.dataset.k), a = alvo(f), v = (ehSig(f.k) ? a.nome : a.value) || ""; if (c !== document.activeElement && c.value !== v) c.value = v; const ok = f.k === "conclusao da analise" ? v !== "pendente" : !!v.trim(); if (!ok) n++; c.parentElement.classList.toggle("falta-ok", ok); });
  $("faltasTit").textContent = n ? `Falta preencher (${n})` : "Tudo preenchido"; $("faltasDica").style.display = n ? "" : "none";
}
function resumoServidor(){ const d = dados(); $("servResumo").textContent = d.nome ? "- " + [d.nome, d.sigla, d.matricula, d.unidade].filter(Boolean).join(" · ") : ""; }

/* ---------- edição do texto na própria prévia ---------- */
let ED = null;   // {el, id, b, ini}
/* valor atual de um campo que estava pendente quando o parágrafo foi editado */
function resolverFaltas(x, d){
  const m = {"nome do servidor": d.nome, cargo: d.cargo, "sigla do cargo": d.sigla, "unidade de exercicio": d.unidade, matricula: d.matricula, "nº": d.numero, ano: d.ano, data: d.dataExt, processo: d.processo};
  todosCampos().forEach(c => m[chaveRot(c.rotulo)] = lit((valoresCampos[c.id] || "").trim()));
  itensPedido.forEach(i => m["fundamento do impedimento, item " + i.letra] = lit((i.motivo || "").trim()));
  return x.replace(/\u0001\[(.*?)\]\u0002/g, (t, r) => m[chaveRot(r)] || t);
}
let RETIRADOS = [], USADAS = new Set();
function aplicarEdicoes(B, d){
  const out = []; let n = 0; RETIRADOS = []; USADAS = new Set();
  const vai = b => { if (b.k === "p") b.n = ++n; out.push(b); };
  for (const b of B){
    const e = b.id && EDICOES.get(b.id);
    if (b.k === "em" && ementaEditada) b.x = resolverFaltas(b.x, d);
    if (!e){ vai(b); continue; }
    USADAS.add(b.id);
    const mudou = resolverFaltas(e.orig, d) !== b.x;
    if (!e.t){ if (!RETIRADOS.includes(b.id)) RETIRADOS.push(b.id); continue; }
    resolverFaltas(e.t, d).split("\n").map(l => l.trim()).filter(Boolean).forEach((l, i) => vai(Object.assign({}, b, {x: l, pre: i ? "" : b.pre, base: b.x, editado: true, mudou: mudou && !i})));
  }
  return out;
}
function desenharRetirados(){
  const n = new Set(PREVIA.filter(b => b.editado).map(b => b.id)).size, m = RETIRADOS.length, el = $("edInfo"), fora = [...EDICOES].filter(([id, e]) => e.t && !USADAS.has(id)).length;
  el.innerHTML = (n ? `<b>${n} editado(s) à mão.</b> ` : "") + (m ? `<b>${m} parágrafo(s) retirado(s).</b> <button type="button" class="lk">Restaurar os retirados</button> ` : "") + (fora ? `<b class="foraEd">${fora} edição(ões) sua(s) não aparece(m)</b> porque a situação, a conclusão ou o pedido mudou; volta(m) se você retornar à opção anterior.` : "");
  const b = el.querySelector("button"); if (b) b.onclick = () => { RETIRADOS.forEach(id => EDICOES.delete(id)); render(); };
}
const semMarca = x => x.replace(/[\u0001\u0002]/g, "").replace(/\u0003/g, "*");
function editarParagrafo(el){
  let b = PREVIA[+el.dataset.ed]; if (!b) return;
  if (ED){   // concluir a edição anterior pode mudar a posição dos parágrafos: procura o mesmo de novo
    const n = PREVIA.filter(o => o.k === b.k && o.id === b.id && o.x === b.x).indexOf(b); terminarEdicao(true);
    b = PREVIA.filter(o => o.k === b.k && o.id === b.id && o.x === b.x)[n]; if (!b) return;
  }
  el = document.querySelector(`#previa [data-ed="${b.i}"]`); if (!el) return;
  let texto = b.x;
  if (b.id && EDICOES.has(b.id)){   // parágrafo dividido em vários: edita o conjunto
    const irmaos = PREVIA.filter(o => o.id === b.id); texto = irmaos.map(o => o.x).join("\n"); el = document.querySelector(`#previa [data-ed="${irmaos[0].i}"]`);
    irmaos.slice(1).forEach(o => { const x = document.querySelector(`#previa [data-ed="${o.i}"]`); if (x) x.style.display = "none"; });
  }
  el.innerHTML = inl(texto); el.setAttribute("contenteditable", "plaintext-only"); if (el.contentEditable !== "plaintext-only") el.setAttribute("contenteditable", "true");
  el.setAttribute("role", "textbox"); el.setAttribute("aria-label", "Editar parágrafo");
  ED = {el, b, ini: serializar(el)};
  const bar = document.createElement("div"); bar.id = "barraEd";
  bar.innerHTML = '<button class="mini" data-k="ok">Concluir</button><button class="sec mini" data-k="nao">Cancelar</button>' + (b.editado || b.k === "em" && ementaEditada ? `<button class="sec mini" data-k="orig">${b.k === "em" ? "Restaurar toda a ementa" : "Voltar ao texto do modelo"}</button>` : "") + '<button class="sec mini" data-k="tirar">Retirar parágrafo</button>';
  bar.onmousedown = e => e.preventDefault();
  bar.onclick = e => { const k = e.target.dataset.k; if (!k) return; if (k === "ok") terminarEdicao(true); else if (k === "nao") terminarEdicao(false); else if (k === "orig") restaurarParagrafo(); else retirarParagrafo(); };
  el.after(bar);
  el.onpaste = e => { e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain").replace(/\r/g, "").replace(/\n{2,}/g, "\n")); };
  el.onkeydown = e => { if (e.key === "Escape"){ e.preventDefault(); e.stopPropagation(); terminarEdicao(false); } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)){ e.preventDefault(); terminarEdicao(true); } };
  el.addEventListener("blur", () => { const fecha = () => { if (!ED || ED.el !== el || document.activeElement === el || !document.hasFocus()) return; if (apontando) setTimeout(fecha, 60); else terminarEdicao(true); }; setTimeout(fecha, 120); });   // com o botão do mouse apertado, espera o clique terminar
  el.focus({preventScroll: true});
}
let apontando = false;
document.addEventListener("pointerdown", () => { apontando = true; }, true); for (const ev of ["pointerup", "pointercancel"]) document.addEventListener(ev, () => { apontando = false; }, true);
/* DOM editado -> texto com as marcações internas (** negrito, * itálico, campo pendente) */
function serializar(no){
  const cada = (t, m) => t.split("\n").map(l => l.trim() ? m + l.trim() + m + (/\s$/.test(l) ? " " : "") : l).join("\n").replace(/^/, /^[ \t]/.test(t) ? " " : "");   // a marca abre e fecha em cada linha
  let s = "";
  for (const c of no.childNodes){
    if (c.nodeType === 3){ s += lit(c.data.replace(/\u00a0/g, " ")); continue; } if (c.nodeType !== 1) continue;
    const t = serializar(c), g = c.tagName;
    if (g === "BR") s += "\n"; else if (g === "DIV" || g === "P") s += (s && !s.endsWith("\n") ? "\n" : "") + t;
    else if (!t.trim()) s += t; else if (g === "B" || g === "STRONG") s += cada(t, "**"); else if (g === "I" || g === "EM") s += cada(t, "*");
    else if (g === "MARK") s += /^\[.*\]$/.test(t.trim()) ? M1 + t.trim() + M2 : t; else s += t;
  }
  return s;
}
function terminarEdicao(gravar, semRender){
  if (!ED) return; const {el, b, ini} = ED, t = serializar(el); ED = null;
  if (gravar && t !== ini){ const lim = t.split("\n").map(l => l.trim()).filter(Boolean).join("\n"); if (!lim){ if (b.k === "em") gravarEmenta(b, ""); else tirar(b); } else if (b.k === "em") gravarEmenta(b, lim); else EDICOES.set(b.id, {orig: b.base || b.x, t: lim}); }
  if (!semRender) render();
}
function gravarEmenta(b, t){
  const em = PREVIA.filter(x => x.k === "em");
  $("ementaTxt").value = em.map(x => x === b ? t : semMarca(x.x)).filter(l => l.trim()).map(semMarca).join("\n"); ementaEditada = true; ementaDe = chaveModelo();
}
function tirar(b){
  if (b.id.startsWith("dev/")){ EDICOES.delete(b.id); $("dev" + b.id.slice(4)).checked = false; }   // a letra do item é refeita
  else EDICOES.set(b.id, {orig: b.base || b.x, t: ""});
}
function retirarParagrafo(){ const b = ED.b; ED = null; if (b.k === "em") gravarEmenta(b, ""); else tirar(b); render(); toast("Parágrafo retirado.", "Desfazer", () => { if (b.k === "em"){ andar("antes", "depois"); return; } EDICOES.delete(b.id); if (b.id.startsWith("dev/")) $("dev" + b.id.slice(4)).checked = true; render(); }); }
function restaurarParagrafo(){ const b = ED.b; ED = null; if (b.k === "em"){ ementaEditada = false; ementaDe = ""; } else EDICOES.delete(b.id); render(); }

/* ---------- registro de tempos (sem dados pessoais) ---------- */
function iniciarTempo(t0){ if (!CASO.inicio){ const a = Date.now(); CASO.inicio = t0 || a; CASO.ult = a; CASO.ativo = a - CASO.inicio; } }
for (const ev of ["pointerdown", "keydown", "wheel"]) document.addEventListener(ev, () => { if (!CASO.inicio) return; const a = Date.now(); CASO.ativo += Math.min(a - CASO.ult, 120000); CASO.ult = a; }, {passive: true, capture: true});   // pausa acima de 2 min não conta
function registrarTempo(){
  iniciarTempo(); const T = guarda.ler("tempos", {}), a = Date.now(), min = ms => Math.round(ms / 6000) / 10, r = T[CASO.id] || {primeiro: min(CASO.ativo), corrido: min(a - CASO.inicio), n: 0};
  Object.assign(r, {em: a, numero: $("numero").value.trim(), ano: $("data").value.slice(0, 4), atividade: atv.nome, situacao: vari.rotulo, ultimo: min(CASO.ativo), n: r.n + 1, edicoes: EDICOES.size + (ementaEditada ? 1 : 0), copilot: doCopilot().length > 0,
    sugAtv: CASO.sugerida ? (CASO.sugerida === atv.id ? "sim" : "não") : "sem sugestão", sugVar: CASO.sugVar ? (CASO.sugerida === atv.id && CASO.sugVar === vari.id ? "sim" : "não") : "sem sugestão", versao: VERSAO.n});
  T[CASO.id] = r; guarda.por("tempos", T);
}
$("baixarTempos").onclick = () => {
  const l = Object.values(guarda.ler("tempos", {})).sort((a, b) => a.em - b.em); if (!l.length){ toast("Ainda não há tempos registrados."); return; }
  const q = x => { let s = typeof x === "number" ? String(x).replace(".", ",") : String(x === undefined ? "" : x); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  const cab = ["Data", "Nº do parecer", "Ano", "Atividade", "Situação", "Minutos de uso até o 1º Word", "Minutos corridos até o 1º Word", "Minutos de uso até o último Word", "Vezes que gerou o Word", "Parágrafos editados na tela", "Usou o Copilot", "Aceitou a atividade sugerida", "Aceitou a situação sugerida", "Versão"];
  const lin = l.map(r => [new Date(r.em).toLocaleDateString("pt-BR"), r.numero, r.ano, r.atividade, r.situacao, r.primeiro, r.corrido, r.ultimo, r.n, r.edicoes, r.copilot ? "sim" : "não", r.sugAtv, r.sugVar, r.versao]);
  salvar(new Blob(["\ufeff" + [cab, ...lin].map(x => x.map(q).join(";")).join("\r\n")], {type: "text/csv;charset=utf-8"}), "tempos-gerador-parecer.csv");
};
$("apagarTempos").onclick = () => { if (confirm("Zerar o registro de tempos deste navegador?")){ guarda.tirar("tempos"); toast("Registro de tempos zerado."); } };

/* ---------- arrastar e soltar ---------- */
const ehArquivo = e => e.dataTransfer && [...e.dataTransfer.types].includes("Files"); let arrasto = null;
document.addEventListener("dragover", e => { if (!ehArquivo(e)) return; e.preventDefault(); $("soltar").classList.add("on"); clearTimeout(arrasto); arrasto = setTimeout(() => $("soltar").classList.remove("on"), 250); });
document.addEventListener("drop", e => { if (!ehArquivo(e)) return; e.preventDefault(); $("soltar").classList.remove("on"); if ($("paneAI").style.display !== "none") return; const f = e.dataTransfer.files; if (f.length > 1) toast("Um formulário por vez: lendo o primeiro."); if (f[0]) lerArquivo(f[0]); });

/* ---------- janela "Meus pareceres" e início ---------- */
$("btnCasos").onclick = () => { registrarEstado(); desenharCasos(); $("dlgCasos").showModal(); };
$("fecharCasos").onclick = () => $("dlgCasos").close();
$("buscaCasos").oninput = desenharCasos;
$("prazoCasos").onchange = e => {
  const p = +e.target.value;
  if (!p && listaCasos().length && !confirm("Parar de guardar e apagar agora todos os casos guardados neste navegador?")){ e.target.value = String(prazoDias()); return; }
  const vence = p ? listaCasos().filter(c => Date.now() - c.em > p * DIA).length : 0;
  if (vence && !confirm(`Com esse prazo, ${vence} caso(s) mais antigo(s) serão apagados agora. Continuar?`)){ e.target.value = String(prazoDias()); return; }
  if (!guarda.por("prazo", p)) toast("Este navegador não permite guardar os casos.");
  if (!p) listaCasos().forEach(c => guarda.tirar("caso:" + c.caso.id)); else { limparVencidos(); salvarCaso(); }
  if (!p) $("salvo").textContent = temConteudo() ? "Este caso não está sendo guardado" : "";
  contarCasos(); desenharCasos();
};
$("apagarCasos").onclick = () => { if (!confirm("Apagar todos os casos guardados neste navegador? O parecer aberto continua na tela e só volta a ser guardado se você mudar algo nele. Não dá para desfazer.")) return; listaCasos().forEach(c => guarda.tirar("caso:" + c.caso.id)); naoGuardarAgora(); contarCasos(); desenharCasos(); };
$("btnCfg").onclick = () => { abaAtiva("ger"); focarElemento($("cfgBox")); };
$("verTodas").onclick = () => { verTodasVar = !verTodasVar; desenharVariantes(); };
$("usarLivre").onclick = () => selecionarVariante("__livre__");
function iniciarCasos(){
  $("versao").textContent = `versão ${VERSAO.n} · ${VERSAO.data}`;
  limparVencidos(); contarCasos(); iniciado = true; reiniciarHist();
  const c = listaCasos().find(c => !c.caso.gerado || c.caso.alterado); if (!c) return;
  const box = $("avisoRetomar"); box.style.display = "";
  box.innerHTML = `<span>Você parou no parecer de <b>${escH(c.nome || c.atividade || "um servidor sem nome")}</b>, em ${quando(c.em)}.</span><button class="mini" data-k="sim">Continuar de onde parei</button><button class="sec mini" data-k="nao">Agora não</button>`;
  box.querySelector('[data-k="sim"]').onclick = () => abrirCaso(c.caso.id);
  box.querySelector('[data-k="nao"]').onclick = () => { box.style.display = "none"; };
}
