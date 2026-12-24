/* ---------- lógica para casos sem antecedente: cruza a atividade com os riscos da função ----------
   Origem: 472 casos públicos da CGU lidos com o resultado à vista, 58 deles da Receita, e as normas (Lei 12.813, Lei 8.112,
   Manual da CGU). Só propõe conclusão com base firme; no resto mostra as hipóteses e o que falta saber. O parecerista decide. */
const LOGICA = {uso: []};   // análises que o parecerista mandou para o parecer: {rot, res, paras}
/* o que é matéria da Receita, pelo conteúdo do trabalho privado. "nucleo": prestar esse serviço a terceiros foi sempre, ou quase, barrado nos casos lidos */
const MATERIAS = [
  {n: "investimentos de terceiros", nucleo: 1, por: "a RFB detém dados econômicos e fiscais, não públicos, das empresas e pessoas sobre as quais se recomendaria investir", r: /valores mobiliarios|(assessor\w*|consult\w*|analis\w*|recomenda\w*|gest(ao|or\w*)|planej\w*|orient\w*|carteira)[^.;]{0,30}(investiment|financ\w*\b(?! d[ao] (associa|condominio|igreja|entidade))|patrimoni)/},
  {n: "tributos", nucleo: 1, por: "orientar particulares em matéria tributária é o reverso da função de tributar, fiscalizar e julgar exercida pela RFB", r: /tribut|\bfisco\b|\bimposto|\birpf|\bdirpf|\bicms\b|\bipi\b|\bcofins\b|(planejamento|assessoria|consultoria|escrituracao|auditoria|modulo|area|incentivos?|beneficios?) fisca(l|is)|restituicao de|malha fina|autuac|creditos? (de|do) (pis|ipi)|planejamento sucessorio|precatori/},
  {n: "contabilidade", nucleo: 1, por: "a escrituração contábil é a base das obrigações que a RFB fiscaliza", r: /contabil(idade)?\b|\bcontador(a|es)?\b|escrituracao|balancos?\b|folha de pagamento/},
  {n: "comércio exterior e portos", nucleo: 1, por: "a RFB controla a entrada e a saída de mercadorias e habilita e fiscaliza quem atua nesse setor", r: /aduan|comercio exterior|\bimportador|\bexportador|\bimporta(r|cao)|\bexporta(r|cao)|despachante|praticag|\bpratico\b|portuari|\b(no|do) porto\b|alfandeg|recinto|agente de carga|conferente de carga|frete internac|free ?shop|loja franca|trading|desembarac|\bnavios?\b/},
  {n: "cadastros, obras e regularização perante a RFB", nucleo: 1, por: "o serviço consiste em obter ou regularizar perante a RFB aquilo que ela concede e controla", r: /certificados? digita|(abertura|abrir|regulariza\w*|legaliza\w*) (de |d[ao]s? )?(empresas?|cnpj|cpf|obras?) (para|de) (terceir|client|outr)|parcelament\w* (de|para) |certidao negativa|afericao (de|da) obra|regularizacao (da|de|das) obra/},
  {n: "licitações e contratos", por: "a RFB licita e contrata, e o servidor pode ter acesso a informação sobre esses certames", r: /licitac|pregao|pregoes/},
  {n: "mercadorias apreendidas e leilões", por: "a RFB apreende, destina e leiloa mercadorias", r: /leil(ao|oes)|mercadorias? (doad|apreend)|bens apreendid/},
  {n: "investigação e dados pessoais", por: "a RFB guarda dados cadastrais, patrimoniais e fiscais protegidos por sigilo", r: /detetive|investigac\w* (particular|privad|patrimon)|levantamento (de )?patrimon|localiza\w* (de )?(bens|devedor|pessoas)|due diligence|inteligencia (de mercado|comercial|patrimonial)|dossie/}];
const RE_RECURSO = /\b(processamento|computador\w*|equipament\w*|auditorio|impressora\w*|instalac\w*|veiculos?|servidores (ocios|parad|de rede|do data ?center)\w*)\b[^.;]{0,30}\b(d[oa]|n[oa]) (orgao|receita|rfb|reparticao|unidade|data ?center|meu trabalho)\b/;   // uso de bens da repartição (art. 117, XVI, da Lei 8.112)
const RE_AFASTA = /confinament|confinad[oa]|\b(sessenta|noventa|[6-9]\d|1\d\d) dias (seguidos|fora|de (gravac|viagem|embarque))/;
const RE_NAT = [   // natureza do trabalho, na ordem em que é testada
  ["imagem", /\b(imagens|videos?|fotos|telas|bastidores|rotina) (d[oa]s?|n[oa]s?|internos?|internas?) ?(interior|dentro|sistemas?|reparticao|receita|trabalho na)/],
  ["cargo_publico", /conselheir[oa] tutelar|\b(mandato|vereador\w*|prefeit[oa] (municipal|de)|vice-?prefeit[oa]|cargo (publico|em comissao|efetivo|comissionado)|emprego publico)\b/],
  ["cuidado_legal", /\b(curatel\w*|curador\w* d[aeo]|tutel[ao]|tutor legal|inventariante|testamenteir\w*)\b/],
  ["proprio", /(para|de) (uso|consumo) (proprio|pessoal)|\bcomprar (um|uma|o|a) (carro|veiculo|moto|imovel|casa|apartamento|terreno|barco)\b/],
  ["perito_juiz", /(perit[oa]|pericia)[^.;]{0,40}(judicial|juiz|justica|nomead)|(nomead[oa])[^.;]{0,40}perit/],
  ["assistente", /assistente tecnic[oa]|laudo para (a|uma) parte/],
  ["parente", /\b(minha|meu|da|do|a|o) (espos[oa]|marido|conjuge|filh[oa]|companheir[oa]|irma|irmao|cunhad[oa]|mae|pai|sogr[oa])\b[^.;]{0,50}\b(trabalha|e contratad|foi contratad|estagi|abr(iu|ira)|tem empresa|presta|passou a|e soci|vai ser|sera|empregad)/],
  ["capital", /\b(cotista|quotista|soci[oa] (participante|oculto|investidor|minoritari\w*|sem (gerencia|gestao|administra\w*))|acionista|investidor(a)? anjo|(investir|aplicar|aportar|comprar (acoes|cotas))|sem (gerencia|gestao|administrar))/],
  ["gestao", /\b(administrador(a)?(?! judicial)|gerente|gerenciar|gerir|empresari[oa]|titular|diretor(a)? (de|da|do) (empresa|loja|clinica|escritorio)|abrir (uma |um |minha |meu )?(empresa|negocio|loja|franquia|mei|cnpj)|\bmei\b|soci[oa][- ]administrador\w*|assumir (a|o) (loja|empresa|negocio))/],
  ["representacao", /\b(procurador(a)?\b|procuracao|despachante|intermediar|intermediari[oa]|representar|protocolar|acompanhar (o |os )?(processo|pedido)s?|lobby|relacoes governamentais)/],
  ["ensino", /\b(aulas?|cursos?|palestr\w*|profess\w*|lecionar|docen\w*|instrut\w*|minicurs\w*|oficinas?|tutor\w*|treinament\w*|capacita\w*|workshop)/],
  ["conteudo", /\b(livros?|e-?books?|revista|editor(a|-chefe|a-chefe)?|canal|podcast|videos?|redes sociais|instagram|youtube|blog|artigos?|newsletter|coluna|aplicativo|jogos?)/],
  ["pesquisa", /\b(pesquisa|pesquisador\w*|bolsa|doutorad\w*|mestrad\w*)/],
  ["advocacia", /\badvoca|advogad/],
  ["entidade", /\b(associacao|sindicato|ong|igreja|clube|cooperativa|fundacao|condominio|conselho|comite|instituto|santa casa)\b/],
  ["consultoria", /consult|assessor|mentor|planejador|auditori|due diligence/],
  ["comercio", /\b(vender|venda|revend\w*|comerci\w*|loja)\b/],
  ["emprego", /\b(emprego|empregad[oa]|contratad[oa] (por|pela|como)|vaga|clt|carteira assinada)\b/]];
const RE_INTERESSADO = /\b(contador\w*|contabilist\w*|escritorio\w* (de )?(contab|advoca)\w*|advogad[oa]s|despachantes?|importador\w*|exportador\w*|licitantes|fornecedor\w*|contribuintes (autuad|fiscaliz)\w*|empresas? (d[oa]s? (setor|regiao)|autuad|fiscaliz|do comercio)\w*|operador\w* (portuari|logistic|aduan)\w*|usuari[oa]s? d[oe]s? sistema|sindicato\w*|in company|transportador\w*|recintos?)/;
const NAO_FATO = {sim: true, nao: false};
function cruzar(texto){
  const f = fichaDe(texto), u = FICHA.u, t = soPretensao(f ? [f.desc, f.papel && "como " + f.papel, f.quem && "para " + f.quem, f.detalhes].filter(Boolean).join("; ") : texto), curto = f ? soPretensao([f.desc, f.papel].filter(Boolean).join("; ")) : t, quem = f ? norm(f.quem + " ; " + f.desc) : t, fu = semNegacao(base(6));
  const sim = i => /^\s*[“"]?sim\b/i.test($("q" + i).value), nao = i => /^\s*[“"]?n[ãa]o\b/i.test($("q" + i).value), tri = v => v in NAO_FATO ? NAO_FATO[v] : null;
  const cargo = $("cargoSel").value, F = {t, f, carreira: /^(AFRFB|ATRFB)$/.test(cargo), cargo};
  F.nat = (RE_NAT.find(([, r]) => r.test(curto)) || RE_NAT.slice(0, 8).find(([, r]) => r.test(t)) || [f && /empregad|clt/.test(norm(f.papel)) ? "emprego" : "servico"])[0];
  if (F.nat === "capital" && /\b(trabalhar|atuar|prestar|tecnic|gerir|gerente|administrador|consultor)/.test(curto) && !/sem (gerencia|gestao|administra|trabalh)/.test(t)) F.nat = "servico";
  if (F.nat === "gestao" && /condominio|sindic[oa]|associacao|\bong\b|igreja/.test(curto)) F.nat = "entidade";
  F.toca = MATERIAS.filter(m => m.r.test(curto) || (f && m.r.test(quem))).map(m => m);
  F.mesmo = JR.t.filter(x => f ? (f.assuntos.includes(x.nome) && u.func.assuntos.includes(x.nome)) || (x.a.test(curto) && x.f.test(fu)) : x.a.test(t) && x.f.test(fu)).map(x => x.nome.replace(/ \(.*\)/, ""));
  F.rfb = f ? tri(f.rfb) : sim(4) ? true : nao(4) ? false : null; F.orgao = f ? tri(f.orgao) : null; F.decide = f ? tri(f.decide) : nao(8) ? false : null;
  { const o = orientaParticulares(t); F.orienta = !!o; if (o && !F.toca.length) F.toca.push({n: "atuação do órgão", nucleo: 1, por: "ensinar particulares a se posicionar diante da fiscalização ou dos certames do órgão inverte o interesse que o servidor deve proteger"}); }
  F.publico = F.orienta || RE_INTERESSADO.test(quem); F.familia = /\b(parentes?|mae|pai|ti[oa]|espos[oa]|marido|irma|irmao|filh[oa]|cunhad[oa]|sogr[oa]|prim[oa]|famili\w*|av[oó])\b/.test(f ? norm(f.quem + " " + f.desc) : t); F.gratis = /\b(gratuit\w*|sem remuneracao|voluntari\w*|nao remunerad\w*|de graca|sem cobrar)\b/.test(f ? norm([f.papel, f.detalhes, f.desc].join(" ")) : norm(texto));
  return F;
}
const RES_LOG = {sem_conflito_ressalvas: "Sem conflito, com ressalvas", sem_conflito: "Sem conflito", conflito: "Há conflito", outro: "Impedimento de outra ordem", complementar: "Pedir complementação"};
/* hipóteses do caso, da mais provável para a menos; forte = pode ser proposta como conclusão */
function logica(texto){
  if (!texto.trim()) return null; const F = cruzar(texto), H = [], por = [], falta_ = [], n = F.nat, nuc = F.toca.filter(m => m.nucleo), serv = !["ensino", "conteudo", "pesquisa", "capital", "parente", "entidade", "perito_juiz", "imagem", "proprio", "cuidado_legal", "cargo_publico"].includes(n);
  const h = (res, se, inc) => H.push({res, se, inc: inc || []}), nomes = l => l.length > 1 ? l.slice(0, -1).join(", ") + " e " + l[l.length - 1] : l[0] || "";
  let forte = true, regra = "";
  for (const m of F.toca) por.push(`O trabalho privado toca matéria da Receita (${m.n}): ${m.por}.`);
  if (F.mesmo.length) por.push(`A função atual trata do mesmo assunto: ${nomes(F.mesmo)}.`);
  if (F.rfb) por.push("Quem contrata, paga ou é atendido tem interesse em curso na RFB."); if (F.decide) por.push("A função permite decidir ou influir sobre essa pessoa ou empresa."); if (F.orgao) por.push("A atividade inclui atuar por terceiro perante órgão público."); if (F.publico && ["ensino", "conteudo"].includes(n) && F.toca.length) por.push("O público é formado por quem se relaciona com a RFB.");
  if (/\b(rifas?|bingos?|jogo do bicho|agiota\w*|emprest\w+ (o |meu |de )?(dinheiro|recursos)[^.;]{0,40}juros)\b/.test(F.t)){ regra = "ilicito"; h("outro", "a exploração depender de autorização legal que não existe"); h("sem_conflito_ressalvas", "houver autorização legal e ausência de habitualidade"); forte = false; }
  else if (RE_RECURSO.test(F.t)){ regra = "recurso"; h("outro", ""); }
  else if (n === "cargo_publico"){ regra = "cargo"; h("outro", ""); h("sem_conflito_ressalvas", "a acumulação estiver entre as admitidas pela Constituição (art. 37, XVI) e houver compatibilidade de horários"); forte = !/profess|medic|enfermeir|saude|docen/.test(F.t); }
  else if (n === "imagem"){ regra = "imagem"; h("outro", ""); h("sem_conflito_ressalvas", "não houver imagens, sistemas ou rotinas internas"); forte = false; }
  else if (/leil(ao|oes)[^.;]{0,60}(receita|rfb|apreend)|(receita|rfb)[^.;]{0,40}leil/.test(F.t) && !["ensino", "conteudo"].includes(n)){ regra = "leilao"; h("outro", ""); }
  else if (n === "cuidado_legal"){ regra = "cuidado"; h("sem_conflito_ressalvas", ""); }
  else if (n === "proprio"){ regra = "proprio"; h("sem_conflito_ressalvas", F.decide ? "for viável abster-se em tudo o que envolva o negócio" : "", ["II"]); if (F.decide){ h("conflito", "houver vantagem no negócio ou a abstenção for inviável", ["II"]); forte = false; } }
  else if (n === "parente"){ regra = "parente"; if (F.decide){ h("conflito", "a abstenção inviabilizar as atribuições", ["V"]); h("sem_conflito_ressalvas", "for viável abster-se nos processos da empresa", ["V"]); H.reverse(); } else h("sem_conflito_ressalvas", "", F.rfb ? ["V"] : []); forte = F.decide !== null || F.rfb === false; }
  else if (F.orgao && serv){ regra = "representa"; h("conflito", "", ["IV"]); if (F.familia){ h("sem_conflito_ressalvas", "for retirada a atuação perante o órgão, ou se tratar de benefício previdenciário ou assistencial de parente até o segundo grau, cônjuge ou companheiro"); forte = false; } }
  else if (n === "gestao" && !(nuc.length)){ regra = "gestao"; h("outro", ""); h("sem_conflito_ressalvas", "a participação for apenas como cotista, sem gerência"); }
  else if (n === "capital"){ regra = "capital"; if ((F.decide || F.mesmo.length) && F.rfb){ h("conflito", "", ["I", "II"]); h("sem_conflito_ressalvas", "a empresa não for alcançada pela atuação do servidor"); forte = !!F.decide; } else { h("sem_conflito_ressalvas", "", F.rfb ? ["II"] : []); if (nuc.length || F.rfb){ h("conflito", "houver trabalho na empresa, acesso a dados do setor ou decisão que a alcance", ["I", "II"]); forte = false; } } }
  else if (n === "perito_juiz" && !nuc.length){ regra = "perito"; h("sem_conflito_ressalvas", "", ["I"]); }
  else if (["ensino", "conteudo", "pesquisa"].includes(n)){
    if (F.toca.length && F.publico || (F.rfb && F.decide)){ regra = "ensino_dirigido"; h("conflito", "", ["I", "II", "III"]); h("sem_conflito_ressalvas", "a turma for aberta ao público em geral e o conteúdo, teórico"); forte = F.publico && nuc.length > 0 || !!F.decide; }
    else if (F.rfb && (F.toca.length || F.mesmo.length)){ regra = "ensino_dirigido"; h("conflito", "quem paga ou assiste depender de decisão do servidor ou de sua unidade", ["II"]); h("sem_conflito_ressalvas", "o público for aberto e o contratante não tiver processo na RFB"); forte = false; }
    else { regra = F.toca.length || F.mesmo.length ? "ensino_aberto" : "alheia"; h("sem_conflito_ressalvas", "", F.toca.length ? ["I"] : []); if (F.toca.length && n === "conteudo"){ h("conflito", "houver orientação individual, venda de material sobre como reduzir tributos ou uso de informação interna", ["I", "III"]); }
      if (n === "conteudo" && F.mesmo.length){ if (H.length < 2) h("conflito", "o conteúdo revelar ou explorar informação obtida no cargo, ou for pago por quem tem interesse na RFB", ["I", "II"]); forte = false; } }
  }
  else if (nuc.length && serv){ regra = "nucleo"; h("conflito", "", ["I", "III"].concat(F.rfb || F.decide ? ["II"] : [], nuc.some(m => /exterior/.test(m.n)) ? ["VII"] : [])); if (F.familia && F.gratis){ h("sem_conflito_ressalvas", "a ajuda for eventual, gratuita e restrita à família"); H.reverse(); forte = false; } }
  else if ((F.toca.length || F.mesmo.length) && serv){ regra = "nucleo"; h("conflito", "", ["I", "III"].concat(F.rfb || F.decide ? ["II"] : [])); h("sem_conflito_ressalvas", "a parte ligada à matéria puder ser retirada e a atividade ainda fizer sentido"); forte = !!(F.rfb || F.decide || (F.toca.length && F.mesmo.length)); }
  else if (F.decide){ regra = "interessado"; if (F.rfb){ h("conflito", "", ["II"]); h("sem_conflito_ressalvas", "for viável excluir esse cliente ou abster-se sem prejuízo do serviço"); } else { h("sem_conflito_ressalvas", "for viável abster-se nos processos do cliente", ["II"]); h("conflito", "a abstenção inviabilizar as atribuições", ["II"]); forte = false; } }
  else if (F.rfb){ regra = "interessado"; h("sem_conflito_ressalvas", "o servidor não influir nas decisões que interessam ao contratante", ["II"]); h("conflito", "a atividade principal do contratante for controlada pela RFB, ou o servidor ou sua equipe influir em suas decisões", ["II", "VII"]); if (serv) H.reverse(); forte = false; }
  else { regra = "alheia"; h("sem_conflito_ressalvas", ""); por.push("Nem o conteúdo do trabalho, nem quem paga por ele, toca a Receita ou a função atual."); if (n === "comercio"){ regra = "comercio"; H.unshift({res: "outro", se: "for venda habitual, com intuito de lucro", inc: []}); H[1].se = "for venda eventual, de bens próprios ou de produção pessoal"; if (/\b(usad[oa]s?|que nao usamos?|artesan\w*|croche\w*|trico|bordad\w*|caseir[oa]s?|por encomenda|bolos?|doces?|fabricacao propria|producao propria|de vez em quando|eventual\w*)\b/.test(F.t)) H.reverse(); forte = false; } }
  if (F.rfb === null) falta_.push("se quem contrata, paga ou é atendido tem processo, contrato ou outro interesse na RFB"); if (F.decide === null && F.rfb !== false) falta_.push("se a função alcança essa pessoa ou empresa"); if (F.f && F.f.orgao === "nao_informado" && (n === "representacao" || nuc.length)) falta_.push("se haverá atuação perante órgão público em nome de terceiro");
  if (H[0].res !== "conflito" && H[0].res !== "outro" && F.rfb === null && F.toca.length) forte = false;
  // o que não se sabe e mudaria o resultado impede propor autorização
  if (forte && H[0].res === "sem_conflito_ressalvas" && (!F.f || (F.rfb === null && !["parente", "cuidado", "proprio", "perito"].includes(regra)) || RE_AFASTA.test(F.t))){ forte = false; H[0].se = H[0].se || "quem contrata, paga ou é atendido não tiver interesse em curso na RFB"; if (H.length < 2) h("conflito", "houver esse interesse e a função alcançar o contratante", ["II"]); }
  return {F, regra, forte, H, por, falta: falta_};
}
/* parágrafos do parecer para a hipótese escolhida */
function parasLogica(L, res, texto){
  const F = L.F, P = [], nomes = l => l.length > 1 ? l.slice(0, -1).join(", ") + " e " + l[l.length - 1] : l[0] || "", at = F.f ? ` de ${minuscula(F.f.desc)}` : " descrita no pedido", fun = F.f && FICHA.u.func.desc ? ` (${minuscula(FICHA.u.func.desc.replace(/[.\s]+$/, ""))})` : "", H = L.H.find(h => h.res === res) || L.H[0];
  P.push(`Quanto à pretensão${at.replace(/[.\s]+$/, "")}, a análise parte do cotejo entre a natureza do trabalho privado, quem dele se beneficia e as atribuições efetivamente exercidas {{g:pelo servidor|pela servidora}} na RFB${fun}, à luz do art. 5º da Lei nº 12.813, de 16 de maio de 2013.`);
  const inc = [...new Set(H.inc)]; if (inc.length) P.push({cit: ["Art. 5º Configura conflito de interesses no exercício de cargo ou emprego no âmbito do Poder Executivo federal:"].concat(ROMANOS.flatMap((r, i) => inc.includes(r) ? [`${r} - ${ART5[i]}`] : []))});
  if (res === "conflito"){
    for (const m of F.toca) P.push(`O trabalho recai sobre matéria própria da Receita Federal (${m.n}): ${m.por}. O inciso III do art. 5º alcança inclusive “a atividade desenvolvida em áreas ou matérias correlatas”.`);
    if (F.mesmo.length) P.push(`${F.toca.length ? "Acresce que a" : "A"} função atual trata do mesmo assunto (${nomes(F.mesmo)}), o que aproxima a atividade privada das informações a que {{g:o servidor|a servidora}} tem acesso em razão do cargo (inciso I).`);
    if (F.rfb || F.decide) P.push(`Quem contrata, paga ou é atendido tem interesse na atuação da RFB${F.decide ? " e pode ser alcançado por ato ou influência " + "{{g:do servidor|da servidora}}" : ""}, situação descrita no inciso II do art. 5º.`);
    if (F.orgao) P.push("A atuação em nome de terceiro perante órgão público encontra óbice no inciso IV do art. 5º e no art. 117, XI, da Lei nº 8.112, de 11 de dezembro de 1990, que só ressalva benefícios previdenciários ou assistenciais de parentes até o segundo grau e de cônjuge ou companheiro.");
    if (L.regra === "ensino_dirigido") P.push("O magistério em si é admitido. O risco está em dirigir o ensino a quem se submete à atuação da RFB, o que o aproxima de consultoria a interessados.");
    P.push("O risco está no núcleo da atividade, tal como apresentada: não se identifica ressalva capaz de afastá-lo sem descaracterizar a pretensão. A eventual ausência de ganho ou de dano não altera a conclusão (art. 4º, § 2º, da mesma Lei).");
  } else if (res === "outro"){
    P.push({gestao: "O art. 117, X, da Lei nº 8.112, de 11 de dezembro de 1990, proíbe ao servidor participar de gerência ou administração de sociedade privada e exercer o comércio, exceto na qualidade de acionista, cotista ou comanditário. A pretensão, como descrita, envolve gerir ou titularizar empresa.", comercio: "O art. 117, X, da Lei nº 8.112, de 11 de dezembro de 1990, proíbe ao servidor exercer o comércio, exceto na qualidade de acionista, cotista ou comanditário. A venda habitual, com intuito de lucro, enquadra-se na vedação.",
      leilao: "A aquisição, por servidor da RFB, de mercadorias por ela leiloadas encontra óbice nas normas que vedam a participação de agentes do órgão em seus próprios certames.", imagem: "A divulgação de imagens, sistemas ou rotinas internas depende de autorização institucional e se sujeita ao dever de sigilo sobre assunto da repartição (art. 116, VIII, da Lei nº 8.112/1990).", recurso: "A pretensão envolve utilizar pessoal ou recursos materiais da repartição em atividade particular, o que o art. 117, XVI, da Lei nº 8.112/1990 proíbe.", cargo: "A pretensão envolve outro cargo, emprego, função ou mandato público. A acumulação só é admitida nas hipóteses do art. 37, XVI, da Constituição e dos arts. 118 a 120 da Lei nº 8.112/1990, e o exercício de mandato segue regras próprias de afastamento.", ilicito: "A exploração descrita depende de autorização legal específica, cuja existência não foi demonstrada."}[L.regra] || "A pretensão encontra óbice em norma diversa da Lei nº 12.813/2013, a indicar.");
    P.push("Esse impedimento basta para obstar a pretensão nos termos apresentados e dispensa o exame do mérito quanto ao conflito de interesses.");
  } else {
    P.push(F.toca.length || F.mesmo.length ? `Há proximidade com matéria da Receita Federal (${nomes([...new Set(F.toca.map(m => m.n).concat(F.mesmo))])}), mas a correlação de assunto, sozinha, não configura conflito.` : "O conteúdo do trabalho não se confunde com matéria de competência da Receita Federal nem com as atribuições exercidas, de modo que não se verifica incompatibilidade material (inciso III).");
    if (["ensino_aberto"].includes(L.regra)) P.push("Deve ser usada apenas informação pública, com abordagem geral e teórica, sem caso concreto, orientação individual a alunos ou leitores, telas de sistemas ou menção ao cargo como credencial.");
    if (L.regra === "capital") P.push("A participação deve limitar-se ao capital, sem gerência, administração ou prestação de serviço à empresa (art. 117, X, da Lei nº 8.112/1990).");
    if (L.regra === "cuidado") P.push("O encargo decorre de decisão judicial ou da lei e visa à proteção de familiar, não a interesse privado de terceiro. Nos atos que envolvam a RFB, {{g:o servidor|a servidora}} deve usar apenas os canais abertos a qualquer cidadão, sem se valer do cargo.");
    if (L.regra === "proprio") P.push("Trata-se de negócio em interesse próprio, e não de serviço a terceiros. {{g:O servidor|A servidora}} deve abster-se de praticar ou influir em ato da RFB relativo ao bem ou à outra parte e seguir os trâmites comuns a qualquer cidadão.");
    if (L.regra === "perito") P.push("Devem ser recusadas nomeações em processos de interesse da União ou que versem sobre matéria de competência da RFB.");
    if (L.regra === "parente") P.push("A atividade é de familiar, e não {{g:do servidor|da servidora}}. Impõe-se a abstenção em qualquer ato que possa beneficiar a empresa ou o familiar (inciso V).");
    if (F.orgao || F.familia && L.regra === "representa") P.push("Fica excluída a atuação em nome de terceiro perante órgãos públicos, salvo as exceções do art. 117, XI, da Lei nº 8.112/1990.");
    P.push(F.rfb || F.decide ? "Como quem contrata ou é atendido pode ter interesse na atuação da RFB, {{g:o servidor|a servidora}} deve abster-se de atuar em processo ou procedimento que o envolva e comunicar o fato à chefia imediata (inciso II)." : "Se pessoa ou empresa com quem se relacione na atividade privada vier a figurar em procedimento sob sua atuação, {{g:o servidor|a servidora}} deve declarar-se {{g:impedido|impedida}} e comunicar o fato à chefia imediata (inciso II).");
  }
  return P;
}
const MOT_LOG = {gestao: "configurar gerência ou administração de sociedade privada (art. 117, X, da Lei nº 8.112/1990)", comercio: "configurar exercício do comércio (art. 117, X, da Lei nº 8.112/1990)", leilao: "envolver leilão promovido pelo próprio órgão", imagem: "envolver divulgação de imagens ou informações internas da repartição", recurso: "envolver o uso de recursos da repartição em atividade particular (art. 117, XVI, da Lei nº 8.112/1990)", cargo: "envolver acumulação de cargo, emprego, função ou mandato público (art. 37, XVI, da Constituição e arts. 118 a 120 da Lei nº 8.112/1990)", ilicito: "depender de autorização legal específica, não demonstrada"};
const motivoLogica = () => { const u = !porItemAtivo() && LOGICA.uso.find(u => u.res === "outro" && u.rot === textoPrincipal()); return u ? u.mot : ""; };
const ART5 = ["divulgar ou fazer uso de informação privilegiada, em proveito próprio ou de terceiro, obtida em razão das atividades exercidas;", "exercer atividade que implique a prestação de serviços ou a manutenção de relação de negócio com pessoa física ou jurídica que tenha interesse em decisão do agente público ou de colegiado do qual este participe;", "exercer, direta ou indiretamente, atividade que em razão da sua natureza seja incompatível com as atribuições do cargo ou emprego, considerando-se como tal, inclusive, a atividade desenvolvida em áreas ou matérias correlatas;", "atuar, ainda que informalmente, como procurador, consultor, assessor ou intermediário de interesses privados nos órgãos ou entidades da administração pública direta ou indireta de qualquer dos Poderes da União, dos Estados, do Distrito Federal e dos Municípios;", "praticar ato em benefício de interesse de pessoa jurídica de que participe o agente público, seu cônjuge, companheiro ou parentes, consanguíneos ou afins, em linha reta ou colateral, até o terceiro grau, e que possa ser por ele beneficiada ou influir em seus atos de gestão;", "receber presente de quem tenha interesse em decisão do agente público ou de colegiado do qual este participe fora dos limites e condições estabelecidos em regulamento; e", "prestar serviços, ainda que eventuais, a empresa cuja atividade seja controlada, fiscalizada ou regulada pelo ente ao qual o agente público está vinculado."];
const minuscula = s => /^[A-ZÀ-Ý][a-zà-ÿ]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
/* parágrafos em uso: valem enquanto a conclusão daquela atividade for a mesma */
const daLogica = () => { const it = porItemAtivo(); return LOGICA.uso.filter(u => it ? itensPedido.some(i => i.rot === u.rot && i.res === u.res) : vari && u.rot === textoPrincipal() && efetiva(partes()[0]).resultado === u.res).flatMap(u => u.paras); };
function htmlLogica(L, id){
  if (!L) return ""; const sel = (h, r) => `<button type="button" class="sec mini" data-log="${id}" data-res="${h.res}">${r}</button>`;
  return `<div class="logica"><b>Análise pela lógica do caso</b> <span class="badge b-${L.forte ? L.H[0].res : "outro"}">${L.forte ? "proposta: " + RES_LOG[L.H[0].res].toLowerCase() : "sem base firme para propor"}</span>`
    + (L.por.length ? `<ul>${L.por.map(x => `<li>${escH(x)}</li>`).join("")}</ul>` : "")
    + L.H.map((h, k) => `<p>${k === 0 && L.forte ? `<b>${RES_LOG[h.res]}</b>` + (h.inc.length ? ` (art. 5º, ${ROMANOS.filter(r => h.inc.includes(r)).join(", ")})` : "") : `<b>${RES_LOG[h.res]}</b>, se ${escH(h.se || "os fatos informados se confirmarem")}`}. ${sel(h, "Usar no parecer")}</p>`).join("")
    + (L.falta.length ? `<p class="hint">Falta saber: ${escH(L.falta.join("; "))}.</p>` : "") + `<details class="paral" data-par="${id}"><summary>Decisões da CGU em casos parecidos, de outros órgãos</summary><div></div></details><p class="hint">Não é antecedente da Coger. Leia os fundamentos antes de assinar.</p></div>`;
}
function usarLogica(id, res){
  const it = id === "p" ? null : itensPedido[+id], rot = it ? it.rot : textoPrincipal(), L = logica(rot); if (!L) return;
  const paras = parasLogica(L, res, rot), h = L.H.find(x => x.res === res);
  if (it){ it.res = res; it.manual = true; if (res === "outro" && !it.motivo) it.motivo = MOT_LOG[L.regra] || ""; }
  else if (res === "conflito" && vari.resultado !== "conflito"){ selecionarAtividade("generico/__livre__"); DECIDIDO = true; resPrincipal = "conflito"; }
  else { DECIDIDO = true; resPrincipal = res === vari.resultado ? "" : res; }
  if (!it && L.F.f && atv.id === "generico") rotPrincipal = minuscula(L.F.f.desc.replace(/[.\s]+$/, ""));
  const chaveRotulo = it ? rot : textoPrincipal(); LOGICA.uso = LOGICA.uso.filter(u => u.rot !== chaveRotulo).concat({rot: chaveRotulo, res, paras, mot: MOT_LOG[L.regra] || ""});
  ROMANOS.forEach((r, i) => { if (h && h.inc.includes(r)) $("inc" + i).checked = true; });
  ajustarPadroes(); montarOvr(); montarItens(); montarExtras(); montarCampos(); render(); agendar(); toast("Análise incluída no parecer. Leia os fundamentos na prévia.");
}
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-log]"); if (b){ e.preventDefault(); usarLogica(b.dataset.log, b.dataset.res); } });
/* ---------- decisões da CGU para outros órgãos: só carrega quando o parecerista abre a lista ---------- */
const CGU_OUTROS = {gz: "/*__CGU_OUTROS__*/", itens: null, idx: null};
async function carregarCGU(){
  if (CGU_OUTROS.itens) return CGU_OUTROS.itens;
  const bruto = JSON.parse(await new Response(new Blob([b64bytes(CGU_OUTROS.gz)]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
  CGU_OUTROS.itens = bruto.map(([n, d, r, o, x]) => ({n, d, r, o, x})); const df = {}, tf = CGU_OUTROS.itens.map(i => { const t = {}; for (const w of tokensJs(i.x)) t[w] = (t[w] || 0) + 1; for (const w in t) df[w] = (df[w] || 0) + 1; return t; });
  CGU_OUTROS.idx = {df, tf, len: tf.map(t => Object.values(t).reduce((a, b) => a + b, 0))}; return CGU_OUTROS.itens;
}
function parecidosCGU(texto, k){
  const {df, tf, len} = CGU_OUTROS.idx, N = tf.length, med = len.reduce((a, b) => a + b, 0) / N, f = fichaDe(texto), q = [...new Set(tokensJs(f ? [f.desc, f.papel, f.quem].join(" ") : soPretensao(texto)))].filter(w => df[w] && df[w] < N * 0.2).slice(0, 40);
  return CGU_OUTROS.itens.map((it, i) => { let s = 0, c = 0; for (const w of q){ const n = tf[i][w]; if (!n) continue; c++; s += Math.log(1 + (N - df[w] + .5) / (df[w] + .5)) * n * 2.2 / (n + 1.2 * (.25 + .75 * len[i] / med)); } return {it, s, c}; }).filter(x => x.c).sort((a, b) => (b.c > 1) - (a.c > 1) || b.s - a.s).slice(0, k);
}
document.addEventListener("toggle", async e => {
  const d = e.target; if (!d.matches || !d.matches("details.paral") || !d.open) return; const box = d.querySelector("div"); box.innerHTML = '<p class="hint">Procurando…</p>';
  try {
    await carregarCGU(); const rot = d.dataset.par === "p" ? textoPrincipal() : itensPedido[+d.dataset.par].rot, l = parecidosCGU(rot, 5);
    box.innerHTML = l.length ? '<p class="hint">A semelhança é de palavras. A regra de outro órgão nem sempre vale para a Receita: compare a matéria e a função.</p>' + l.map(({it}) => `<div class="par1"><b>${escH(it.r)}</b> · ${escH(it.o)} · ${dmy(it.d)} · Protocolo ${escH(it.n)}<details><summary>Ler a ementa</summary><p>${escH(it.x)}</p></details><label class="chk"><input type="checkbox" data-cita="${escH(it.n)}"${citados.has(it.n) ? " checked" : ""}> citar no parecer</label></div>`).join("") : '<p class="hint">Nenhum caso parecido.</p>';
  } catch (x){ box.innerHTML = '<p class="hint">Este navegador não conseguiu abrir a base. Atualize o Edge ou o Chrome.</p>'; }
}, true);
document.addEventListener("change", e => {
  const n = e.target.dataset && e.target.dataset.cita; if (!n) return; const it = CGU_OUTROS.itens.find(i => i.n === n);
  if (e.target.checked){ juntarCitados([it]); citados.add(n); } else citados.delete(n);
  listarPrecedentes(); render(); agendar();
});
/* o caso guardado leva junto a ementa citada, para reabrir sem carregar a base */
const juntarCitados = l => { for (const i of l || []) if (!PRECEDENTES.itens.some(p => p.n === i.n)) PRECEDENTES.itens.push({n: i.n, d: i.d, r: i.r, rec: "", t: "", x: i.x, o: i.o}); };
const citadosOutros = () => PRECEDENTES.itens.filter(p => p.o && citados.has(p.n));
