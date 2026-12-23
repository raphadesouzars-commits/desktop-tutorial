#!/usr/bin/env python3
"""Regras da camada de prudência (parecer/juizo.json). Editar aqui e rodar: python3 parecer/gerar_juizo.py && python3 parecer/build.py
Expressões em minúsculas e sem acento; são aplicadas ao texto já sem os trechos negados ("não vou abrir loja").
nucleo: expressões que DEFINEM a atividade. Sem uma delas a atividade não é tida por reconhecida.
temas: a = o que o servidor pretende fazer; f = o que ele faz na RFB (perguntas 5 e 6). Se os dois lados batem, a conclusão favorável não é presumida.
vedadas: atividade -> situação usada quando a expressão "se" aparece (ou sempre, se vazia); cargo: só para a carreira tributária e aduaneira."""
import json, pathlib, re
NUC = {
 "declaracao_irpf": r"\b(dirpf|irpf)\b|declarac\w+ .{0,45}(imposto|renda|\bir\b|ajuste anual)|imposto de renda",
 "area_previdenciaria": r"(aula|curso|consultori\w+|palestra)s?.{0,60}previdenciari|planejamento previdenciario",
 "locacao_imovel_conjuge": r"\balug\w+ .{0,60}(marido|esposa|conjuge|companheir)|(sala|imovel) comercial.{0,60}(marido|esposa|conjuge|companheir)",
 "presentes_hospitalidade": r"(pag|custe|banc|arc)\w* .{0,50}\b(passag|hotel|hosped|jantar|viagem|inscricao)|(passag|hotel|hosped|viagem)\w* .{0,40}(pag[oa]s?|custead|por conta d)|\bbrindes?\b|\b(receber|aceitar|ganhar|ganhei|recebi) .{0,30}\b(presente|cortesia|ingresso|brinde|viagem)",
 "advocacia": r"\badvog(ar|ue|ando|acia|ad[oa] (autonom|associad|particular|volunt|dativ))|(como|ser|atuar de|trabalhar de) (uma? )?advogad[oa]|causas (trabalhist|previdenci|civ|de famil|criminai)|exercicio da advocacia|escritorio de advocacia",
 "contabilidade": r"\bcontabilidade|servicos? contab|escritorio contabil|(como|ser|atuar de|trabalhar de) (uma? )?contador(a)?\b(?! de hist)|escrituracao (contabil|fiscal)|consultori?a (tributari|fiscal|contabil)|(assessori?a|planejamento) (tributari|fiscal|contabil)|consultor(a)? (tributari|fiscal)|recupera(r|cao) (de )?(impost|tribut|credit)|pedidos? de (restituicao|compensacao)|defesas? (administrativ|fisca)|folha de pagamento|fechar (os )?balanc|(risco|chance|possib)\w* .{0,30}(autuac|fiscalizac|malha)|autuac\w+ (fiscal|tributar)|\bpgdas\b",
 "interveniente_aduaneiro": r"despachante aduaneir|ajudante de despachante|despachante\b|\bimportar\b|\bexportar\b|\bimportacao\b(?=.{0,80}\b(vend|revend|loja|negocio))|(vend|revend)\w*.{0,90}\bimportacao\b|\btraria (da|do|de)\b|trazer .{0,30}(da china|do exterior|do paraguai|dos estados unidos)|agente de carga|produtos? importad|dropshipping",
 "procuracao_orgaos": r"\bprocuracao\b|como procurador|\brepresentar .{0,40}(perante|junto|na receita|no inss)|despachante (documental|de transito)|(regulariz|parcel|negoci)\w* .{0,40}(debito|divida)s?.{0,40}(empresa|irma|irmao|pai|mae|amig)|(respond|resolv|cuid)\w* .{0,40}(intimac|pendencias?|notificac|malha fina)|acompanhar .{0,30}processos? .{0,40}(receita|orgao|reparticao)",
 "investigacao_particular": r"\bdetetive|investiga(dor|cao|coes) (particular|privad)|levantamento (patrimonial|de patrimonio)|localiza(r|cao de) (bens|pesso|devedor)",
 "turismo": r"\bguia\b.{0,40}(tur|excurs|viage|viaj|grup)|\bexcurs(ao|oes)|agen(te|cia) de (viage|turismo)|guia (acompanhante|local|turist)|vender pacotes",
 "corretor_seguros": r"corretor(a)? de (seguro|plano|consorci)|corretagem de seguro|vend\w+ (de )?(seguros|consorcio|planos? de saude|previdencia privada)|corretora de seguros",
 "servicos_pessoais": r"\bbarb(eir[oa]|earia)|cabelei?reir|cort(ar|e de) cabelo|manicure|\bunhas\b|maquiador|maquiar (noiva|client)|depilac|estetic(a|ista)|massagi|massoterap|personal trainer|educador(a)? fisic|professor(a)? de (educacao fisica|academia|musculacao)|\bcozinh(ar|eir[oa])\b|\bchef\b|\bgarco[mn]|\bbartender|costur(a|ar|eira)\b|marcen(aria|eiro)|\bcarpint|eletricista|encanador|pedreiro|\bpintor\b|pintura de (parede|casa)|jardin(agem|eiro)|consert(o|ar|ando)|cuidador|cuidar de (uma? )?(senhor|idos|crianca|pessoa)|\bdoula|\bbaba\b|adestra|passea(r|dor)|banho e tosa|\bdiarista|\bfaxin|\bmecanic[oa]|animador(a)? de festa|mestre de cerimon|cerimonial|celebrante|decora(r|cao) (de )?festa|organiz\w+ (de )?(festa|casament|evento)s?|entregador|motoboy|entregas? de (moto|bicicleta)|vigilante|seguranca (particular|privad)|salva-vidas|frete",
 "ministro_religioso": r"\bpastor(a|al)?\b|\bdiacon|\bpadre\b|\bsacerdo|\bcapel|\bmissionari|ministro (religios|d[aeo] (cult|eucar|igrej|louvor))|pai de santo|mae de santo|dirigente espiritual|\brabin",
 "curatela": r"\bcurador(a)? (d[aeo]|especial|provis|legal)|\bcuratela|\binterdi(cao|tad)|\btutor(a)? legal|(nomead|sou|ser)\w* .{0,25}(curador|tutor)(a)?\b.{0,40}(mae|pai|irma|tio|tia|avo|sobrinh|filh|juiz)|\btutela d[aeo]",
 "avaliacao_laudos": r"\blaudos?\b|avalia(r|cao|cao de|dor(a)? de) (d?e? ?)(imove|terra|fazenda|bens|maquina|joia|obra)|avaliador(a)?\b|\bvistorias?\b|\bregulador de sinistro",
 "conselho_administracao": r"\b(ceo|cfo|coo|cto)\b|conselho de administracao|conselho consultivo|conselheir[oa] (independente|de administracao|consultiv)|diretor(a)? (d[aeo]|em|financeir\w+ d[aeo]|comercial d[aeo]|executiv\w+ d[aeo]) (uma |um )?(empresa|companhia|startup|sociedade|grupo)",
 "emprego_privado": r"carteira assinada|\bclt\b|emprego (em|n[ao]|de)\b|vaga (de|em|n[ao])\b|\bloja franca|free ?shop|(trabalhar|contratad[oa]) (em|n[ao]|por|para) (uma )?(empresa|supermercado|hotel|restaurante|farmacia|laboratorio|hospital|industria|fabrica|call ?center)|meio periodo",
 "empresa_privada": r"soci[oa][- ]?(administrador|gerente|diretor)|administrador(a)? d[aeo] (empresa|sociedade|holding|negocio)|(administrar|gerenciar|gerir|dirigir|tocar|cuidar d|assumir)\w* (a |o |d?a |d?o )?(gestao|administracao|gerencia|empresa|negocio|loja|restaurante|sociedade|holding|firma|pousada|padaria|clinica|escola)|gerente (d[aeo]|em|n[ao]) (loja|empresa|negocio|restaurante|firma)|(movimento|movimentar|assino|assinar).{0,40}(contas?|contratos).{0,40}(procuracao|empresa|holding)|(negoci|assin|contrat|moviment)\w* .{0,70}(com|por) procuracao|(com|por) procuracao .{0,70}(contrat|contas?|alugue)|administrador(a)? (no|pelo) contrato|\b(ser|seja|seje|serei|figurar como|como) (a |o |uma? )?(unic[oa] )?administrador(a)?\b(?! (de|do|da) (rede|banco|sistema|condominio|bens))|(ficar )?tocando (a|o) \w+|resolvo tudo|quem (manda|toca|decide) (sou|serei) eu|respons\w+ (por|pel[ao]) .{0,30}(financas|equipe|fornecedor|gestao)",
 "socio_cotista": r"\bsoci[oa]\b(?![- ]?(administr|gerente|diretor))|\bcotista|\bquotista|\bacionista|\bcotas\b|\bquotas\b|\bsociedade (com|em|limitada|empresar)|investidor[- ]anjo|sem gerencia",
 "comercio": r"\bmei\b|microempreendedor|empresari[oa] individual|\babrir (uma? |minha |meu )?(loja|comercio|empresa|negocio|restaurante|bar|cafeteria|padaria|franquia|quiosque|mercad|farmacia|pousada|academia|pet ?shop|food)|\b(re)?vend(er|endo|o|edor|edora)\b(?! .{0,25}(acoes|cripto|cotas|titulos|imove|imovel|livro|seguro|softw|ingresso|milha|casa|apart|terren|meu carro|curso|aula|foto|quadro|servico|hotmart))|\bloja\b|\bfranquia|\b(re)?venda de (produt|roup|doce|bolo|artes|cosmet|comida|bebida|eletron|calcad|joia|semijoia)|marketplace|mercado livre|shopee|brech[oó]|\bfood ?truck|\bcervejaria",
 "leilao": r"\bleil(ao|oes)|\barremat|\bhasta publica",
 "corretor_imoveis": r"corretor(a)? (de imove|imobiliari|autonom)|corretagem de imove|\bcreci\b|imobiliaria|intermedi\w+ .{0,30}(imove|casas|apartamento|aluguel)",
 "administracao_bens_proprios": r"\balug(ar|uel|o)\b.{0,60}\b(meu|minha|meus|proprio|propria|apartamento|\bapto\b|casa|imovel|sala|kitnet|chale|quarto)|\bairbnb|por temporada|imove(l|is) propri|holding (patrimonial|familiar)|locacao d[eo]s? (meu|imove)",
 "magisterio": r"\bprofessor(a)?\b(?! de (educacao fisica|yoga|ioga|academia|musculacao))|\blecionar|\bdocencia|\bmagisterio|\b(dar|ministrar|dando|dou) (umas? )?(aula|curso|disciplina|reforco)|\baulas? (de|em|no|na|particular|gravad|online)(?! (yoga|ioga))|\bdocente|\btutor(a|ia)? (ead|online|d[eo] curso|academic|presencia)|\bcursinho|cursos? preparatori|\bmentoria\b.{0,30}concurs|\borientador(a)? de tcc|\bbanca (de|examin)",
 "cursos_publico_especifico": r"(aula|curso|treinamento|capacitacao)s?\b(?=.{0,260}(tribut|fiscal|aduan|\bimposto|importac|receita)).{0,260}(turma fechada|equipe interna|in company|so para (os|as) (funcionari|empregad|client)|para (os|a|as) (equipe|funcionari|empregad|gerentes|client)\w* d|na sede d[eao])|(aula|curso|treinamento|capacitacao|palestra)s?.{0,90}(para|a|aos) (\w+ ){0,3}(despachante|contador(es)?\b|contabilista|importador|exportador|empresas? de contab|escritorios? de contab|advogados tribut)",
 "palestras": r"\bpalestr(a|as|ante|ar)\b|\btreinament|\bworkshop|\bseminari|\bsimposi|\bcongresso",
 "coaching": r"\bcoach|\bmentor(a|ia|ar)?\b",
 "escritor": r"\b(escrev|public)\w+ .{0,30}\blivros?|\blivro\b|\bromance\b|\bescritor|\be-?book|\bpoesia|\bdireitos autorais|\bcoluna (semanal|mensal|d[eo]|n[ao]|em|sobre)|\bcolunista|\bartigos? (para|em|n[ao]) (jorna|revist)|\bcronista|\bhq\b|quadrinhos",
 "conteudo_digital": r"\byoutub|\binstagram|\btik ?tok|\bcanal\b|\bpodcast|\binfluenci|\bredes sociais|\bmonetiz|\bstream|\btwitch|\blives?\b|\bblog\b|\bafiliad[oa]|\bpubli\b|\bseguidores|\bcursos? (online|on-line|digita|gravad)|\bhotmart|\budemy|\binfoproduto",
 "software": r"\bdesenvolv(er|edor|edora|imento|endo)\b.{0,60}(softw|sistem|aplicativ|\bapp\b|\bsite|jogo|web|modulo|programa)|\bsoftware|\bprogramador|\bprogramar\b|\bdesenvolvedor|\baplicativo (de|para|que)|criar (um )?(app|site|aplicativ|jogo)|\bfreelancer (de|em) ti|\b(suporte|servicos?|consultoria|trabalho) (de|em) (ti|informatica|programacao|tecnologia)\b|cientista de dados|ciencia de dados|analise de dados|\bcriacao de sites|\b(fazer|criar|montar) (uns )?(sites?|paginas)|\bsuporte (remoto|tecnico)",
 "engenheiro": r"\bengenheir[oa]\b(?! agron)|\bengenharia\b|\bart\b (no meu|em meu)|responsavel tecnic[oa]|projetos? (arquiteton|estrutura|eletric|de casa)|\barquitet",
 "medicina": r"\bmedic[oa]\b(?! (veterin|do trabalho da))|\bdentista|\bodontolog|\bveterinari|\bplanto(es)? (de|em|n[ao]|aos|medic|notur|veterin)|\bclinica (medica|veterin|odonto)",
 "profissional_saude": r"\benfermeir|\benfermagem|\bfisioterap|\bfonoaudi|\bfarmaceutic|\bbiomedic|terapeuta ocupacional|\bterapia ocupacional|\boptometr|\bprotese|\bradiologia",
 "nutricionista": r"\bnutricionista|\bnutricao\b|consultorio de nutri",
 "terapia_alternativa": r"\bpsicolog[oa]\b|\bpsicanali|\bterapeuta(?! ocup)|\bterapias?\b(?! ocup)|\byoga|\bioga|\breiki|\bacupunt|\bconstelac|\bpsicoterap|\bpilates",
 "fotografia": r"\bfotogra(f|a)|\bmusic[oa]\b(?! alta)|\bbanda\b|\bviolin|\bmusicist|\bsaxofon|\bpianist|\bguitarrist|\btocar? (em|n[ao]|violao|piano|guitarra|bateria)|\bcant(ar|or|ora)\b|\bshow(s)?\b|\bdj\b|\borquestra|\bcompor\b|\bcompositor|\bmusicas\b|\bmusical|\bfilmagem|\bdrone",
 "artes_plasticas_ilustracao": r"\bilustra(r|c|dor)|\bpintura (em|a) (tela|oleo)|\bquadros\b|\bartista plastic|\bartes? plastic|\bescultur|\bceramic|\bexposic(ao|oes) (de arte|d[eo]s? (meus|quadro))|\btatua",
 "ator_audiovisual": r"\bator\b|\batriz\b|\bfigurante|\bteatro|\bcurta-metrag|\bdublador|\blocutor|\bdubla(r|gem)",
 "modelo_publicitario": r"\bmodelo (publicitari|fotografic)|\bcomercial de tv|\bpassarela",
 "radialista": r"\bradialista|programa (de|em|na|numa) radio|\bcomentarista|\bjornalis",
 "motorista_aplicativo": r"\buber\b|\bmotorista (de|por|para) app|\bmotorista de aplicativ|\btaxi|\b99\b|\bcabify|\bindrive|\btransporte (escolar|de passageir)",
 "sindico": r"\bsindic[oa]\b(?! profissional de)|\bsubsindic|\bsindicatura|conselho (fiscal )?d[eo] condominio",
 "direcao_associacao": r"\b(presid\w+|dire(tor|tora|toria|cao)|vice\W?\w*|secretari\w+|conselheir\w+|coordena\w+|membro)\b.{0,60}\b(associacao|ong\b|instituto|fundacao|entidade|grupo escoteiro|cooperativa|sindicato|clube)|\bassociacao\b.{0,80}(presid|diretor|assumir|secretari)",
 "presidente_entidade": r"presid\w+ .{0,40}(igreja|partido|radio comunit|observatorio|diretorio)|observatorio social",
 "tesoureiro": r"\btesour(eir[oa]|aria)\b",
 "conselho_fiscal_sem_fins_lucrativos": r"\bconselho fiscal|\bconselheir[oa] fiscal",
 "clube_futebol": r"\b(conselh|diret|presid)\w+ .{0,40}(clube|futebol|gremio esportiv)",
 "cooperativa_credito": r"cooperativa de credito|\bsicoob|\bsicredi",
 "filantropia": r"\bvoluntari[oa]\b(?! no juiz)|\bvoluntariado|\bfilantrop|trabalho social",
 "filiacao_partidaria": r"\bfilia(r|cao|d[oa]) (a|ao|me|em|n[oa]|partid)\w* ?\w* ?partid|\bcandidat(ar|o|a|ura)\b.{0,40}(veread|deputad|prefeit|eleic|partido)|\bvereador",
 "perito_judicial": r"\bperit[oa]\b|\bpericia|\bassistente tecnic[oa]|calculos? (judicia|trabalhist)",
 "mediador_conciliador": r"\bmedia(dor|dora|cao)\b|\bconcilia(dor|dora|cao)\b|\barbitr(o|a|agem)\b(?=.{0,80}(camara|contrat|confli|litigi|empresarial|extrajud))|camara (privada )?(de )?(arbitra|mediac)",
 "atividade_rural": r"\bprodutor(a)? rural|atividade rural|\bfazenda\b.{0,60}(gado|plant|cri|explor|arrend)|\b(criar|criacao de|engorda de) (gado|ovelh|cavalo|peixe|galinh|abelh|porco|cabra)|\bplanta(r|cao|io)\b|\bagricol|\bapicult|\bpiscicult|\bgado\b|\blavoura|\bcafe especial|\bpecuari|\bsitio\b.{0,80}(leite|plant|produ|cri)",
 "investimentos": r"\bassessor(a)? de investiment|\bconsultor(a)? (de investiment|financeir)|\bagente autonomo|\b(invisto|investir|investimentos?|operar|aplicar)\b.{0,40}(acoes|bolsa|fundo|cripto|bitcoin|renda|tesouro)|(comprar|compra|negociar) .{0,25}\bacoes\b|\bna bolsa\b|\bday ?trad|\btrader|\bplanejador(a)? financeir|\bcriptomoed|\bgestor(a)? de (fundo|carteira|patrimon)",
 "educador_financeiro": r"\beducac(ao|ional) financeira|\beducador(a)? financeir",
 "economista": r"\beconomista",
 "marketing": r"\bmarketing\b(?! (de rede|multinivel))|\bpublicidade\b.{0,30}(agencia|empresa)|social media|gestor(a)? de trafego|\bpublicitari[oa]",
 "designer_interiores": r"\bdesign(er)? (de|d') ?interior|decora(cao|dor|dora) (de )?(interior|ambient|casa)|\bdesigner",
 "tradutor": r"\btradu(tor|tora|cao|coes|zir)|\binterprete\b|\brevis(or|ora|ao) de (texto|livro|tese)|\blegendag",
 "assessoria_nacionalidade_estrangeira": r"\bcidadania (italian|portugues|espanhol|alem|europ)|\bcidadania\b.{0,60}(antepassad|consulad|document)|\bgenealog|\bnacionalidade",
 "esoterismo": r"\btarot?\b|\bastrolog|\bcartoman|\bmapa astral|\bbuzios\b(?=.{0,20}(jog|leit))|\bnumerolog",
 "milhas_aereas": r"\bmilhas\b",
 "consultoria_comercio_exterior": r"(consultor|assessor)\w* .{0,60}(comercio exterior|aduan|importa|exporta|\bradar\b|siscomex)|treinamento.{0,80}(importa|exporta|comercio exterior|aduan|trading|habilitacao)",
 "consultoria_organismo_internacional": r"\b(bid|fmi|banco mundial|onu|pnud|ocde|ciat)\b|organismo internacional|\bcepal",
 "organismo_internacional": r"organizacao mundial das aduanas|\boma\b",
 "consultoria_rh": r"(consultor\w*|recrut\w+|selecao) .{0,30}(rh|recursos humanos|pessoas|gestao de pessoas)|\bheadhunter|\brecrutador",
 "tecnico_esportivo": r"\btecnic[oa] (de|esportiv)\w* ?(futebol|volei|natac|basquete|equipe|time|judo)?\b(?=.{0,60}(time|equipe|atlet|clube|esport|futebol|volei|natac))|\binstrutor(a)? de tiro|\btreinador|\bpreparador fisic|\binstrutor(a)? de (natac|judo|jiu|karat|capoeir|danc|luta|surf|tenis|mergulh|esqui)|\barbitr(o|a|agem)\b(?=.{0,40}(futebol|volei|jogo|partida|campeonat|esport))",
 "controle_dopagem": r"\bdopagem|\babcd\b|antidop",
 "instrutor_aviacao": r"\binstrutor(a)? de voo|\bpilot(o|a|ar) (de aviao|comercial|privad)|\baviacao",
 "pratico": r"\bpraticagem|\bpratic[oa]\b(?= (de|na|no|d[aeo]) (navi|port|zona|barra))|\bpraticante de pratic|como pratico",
 "contador_historias_meditacao": r"\bcontador(a)? de hist|\bcontacao de hist|\bmeditacao",
 "mestrado": r"\b(cursar|fazer|frequentar|ingressar)\b.{0,30}(mestrado|doutorado|pos-gradu)|\bmestrado\b",
 "estudante": r"\bestagio|\bestagiar|\b(cursar|fazer) .{0,25}(graduacao|faculdade|medicina no|curso superior)|\bestudar\b",
 "curso_formacao_concurso": r"curso de formacao",
 "fora_ambito_cargo_publico": r"cargo em comissao .{0,60}(prefeitura|estado|municip|camara)|secretario municipal|\bser cedid|assumir .{0,30}cargo .{0,20}(prefeitura|municip|estad)|(passei|passar|aprovad[oa]|classificad[oa]) (no|em|n?um) (\w+ )?concurso (publico )?(de|do|da|para) .{0,60}(estad|municip|prefeit|federal|universidade)|acumula(r|cao) (de |com |o )?(cargo|outro cargo)|segundo cargo publico",
 "nepotismo_conjuges": r"\bnepotismo|(marido|esposa|conjuge|companheir[oa]).{0,60}(funcao de confianca|cargo em comissao|mesma (unidade|equipe|chefia))",
 "socio_empresa_contrato_poder_publico": r"\b((empresa|soci[oa]|particip|fornec|disput)\w*.{0,80}(licitac|pregao)|contrat\w+ com (o poder publico|a prefeitura|orgao|a receita|a uniao))",
 "inventariante": r"\binventariante|\binventario (d[aeo]|judicial|extrajud)",
 "eireli": r"\beireli\b|sociedade limitada unipessoal|\bslu\b",
}
CARREIRA = "carreira"
VED = [
 {"a": "declaracao_irpf", "v": "dirpf_conjuge_parente_sem_contraprestacao", "se": r"^(?!.*(vizinh|colega|client|amig|cobr|pagam|conhecid|academia|contribuintes|publico)).*(minha|meu|meus|da|do) (esposa|marido|conjuge|companheir|mae|pai|pais|filh|irma|irmao|avo|avos)"},
 {"a": "declaracao_irpf", "v": "dirpf_terceiros_conflito"},  # ordem = prioridade; aplicadas só se a atividade está entre as reconhecidas
 {"a": "contabilidade", "v": "consultoria_tributaria_conflito", "se": r"consultori?a (tributari|fiscal)|consultor(a)? (tributari|fiscal)|(assessori?a|planejamento) (tributari|fiscal)|recupera(r|cao)|pedidos? de (restituicao|compensacao)|defesas? "},
 {"a": "contabilidade", "v": "contabilidade_conflito", "cargo": CARREIRA},
 {"a": "interveniente_aduaneiro", "v": "interveniente_conflito"},
 {"a": "procuracao_orgaos", "v": "beneficio_previdenciario_parente", "se": r"(aposentadoria|beneficio|inss|bpc|loas|pensao).{0,80}(\bmae\b|\bpai\b|esposa|marido|\bavo\b|irma|irmao|companheir)|(\bmae\b|\bpai\b|esposa|marido|\bavo\b|irma|irmao|companheir).{0,80}(aposentadoria|beneficio|inss|bpc|loas|pensao)"},
 {"a": "procuracao_orgaos", "v": "procuracao_conflito"},
 {"a": "conselho_administracao", "v": "conselho_administracao_vedado"},
 {"a": "empresa_privada", "v": "gerencia_em_exercicio_vedada"},
]
TEMAS = [
 ["comércio exterior e aduana", r"importa|exporta|aduan|despachante|trading|bagag|compras (a|em|no|nos|para) (miami|orlando|paraguai|exterior|estados unidos|europa)|viage\w+ de compra|\bcarga\b|\bporto\b|\bnavi|praticag|frete internac|zona franca|alfandeg|comercio exterior", r"aduan|alfandeg|importa|exporta|bagag|despacho (de|adua)|\bporto\b|\bnavi|zona primaria|comercio exterior|\bcarga\b|vigilancia e repress|desembarque|remessa|fronteira"],
 ["mercadorias apreendidas e leilões", r"leil|mercadoria\w* apreend|doac\w+ .{0,30}(receita|mercador)|receita (doa|leiloa)", r"apreend|leil|destinacao|deposito"],
 ["pessoas físicas e imposto de renda", r"imposto de renda|\birpf|\bdirpf|declarac\w+ de (renda|ajuste|pessoa)|malha", r"malha|\birpf|pessoa fisica|declarac\w+ de pessoa|imposto de renda|atendimento|\bcac\b"],
 ["créditos, restituição e cobrança", r"restitui|compensac\w+ (de|trib)|credito\w* (de|do) (pis|icms|ipi|trib)|parcelament|debito|divida|recuperar imposto|recuperac\w+ de credit", r"restitui|compensa|credito|cobranc|parcelament|divida|debito"],
 ["escrituração e sistemas fiscais", r"escriturac|nota fiscal|\bsped\b|\befd\b|\berp\b|modulo fiscal|sistema (fiscal|contabil|tribut)", r"escriturac|leiaute|\bsped\b|\befd\b|nota fiscal|sistema|homolog|tecnologia"],
 ["obras e construção", r"\bobras?\b|construc|constru(ir|tora)|projetos? de casa|predio|engenheir\w+ civil|arquitet|loteament|empreiteir", r"\bobras?\b|construc|\bsero\b|\bcno\b"],
 ["imóvel rural e ITR", r"\bitr\b|terra nua|\blaudo.{0,60}(fazenda|terra|rural)|fazendeir|georreferenc|agronom", r"\bitr\b|rural|terra"],
 ["investigação e inteligência", r"detetive|investiga|levantamento (de )?patrimon|localiza\w+ (de )?(bens|pesso|devedor)|dossie|due diligence", r"investiga|inteligencia|pesquisa|cruzamento|patrimonio de|levantamento"],
 ["licitações e contratos", r"licita|pregao|contrat\w+ com (a receita|o orgao|a uniao)|fornec\w+ (para|a) (a receita|orgao|governo)|venda (para|a) (orgao|governo)", r"licita|contrat|pregao|compras|termo de referencia|fiscal de contrato"],
 ["cadastro e registros", r"\bcpf\b|\bcnpj\b|abertura de empresa|abrir empresas? para|registro de empresa|cidadania|certid(ao|oes)", r"cadastr|\bcpf\b|\bcnpj\b|certid"],
 ["Simples Nacional e MEI", r"simples nacional|\bsimples\b(?= (nacional|que))|exclu\w+ do simples|\bdasn?\b|assessor\w+ (a |de )?mei", r"simples|\bmei\b"],
 ["integridade, ética e disciplina", r"compliance|integridade|etica|correic|anticorrup|canal de denunc", r"corregedoria|disciplin|etica|integridade|responsabiliz"],
 ["entidades sem fins lucrativos", r"imunidade|isencao da entidade|certificacao (da|de) entidade", r"imunidade|isenc|terceiro setor|sem fins"],
 ["previdência", r"previdenciari|aposentadorias?\b.{0,40}(client|segurad|pessoas|causas)|beneficios? do inss|contra o inss", r"previdenc|inss|beneficio"],
 ["setores controlados (bebidas, cigarros, combustíveis)", r"cervej|bebida|cachac|destilaria|vinicola|cigarr|tabac|combustive|posto de gasolina|refinar", r"bebida|cigarr|tabac|selo|registro especial|combustive"],
 ["concursos e capacitação da RFB", r"(concurso|cursinho|preparatori).{0,120}(receita|rfb|auditor|analista tribut)|(receita|rfb).{0,60}concurso", r"concurso|capacita|escola|banca"],
 ["empresas acompanhadas", r"siderurg|mineradora|multinacional|grande empresa|companhia aberta|banco (privad|invest)|montadora", r"maiores contribuintes|acompanhamento (diferenc|economic)|grandes contribuintes"],
 ["contencioso e consultas tributárias", r"direito tributar|legislac\w+ (tributar|aduan)|\btributos?\b|\btributari|\bimpostos\b|\bfiscal\b", r"julgador|\bdrj\b|\bcarf\b|impugnac|tributacao|solucao de consulta|consultas? (sobre|tribut)|contencios|selecao .{0,30}fiscal|programacao fiscal|fiscalizac"],
]
# ensinar em aula aberta ou escrever sobre a matéria do cargo é admitido (ON CGU nº 2/2014): nesses casos o tema, sozinho, não impede a sugestão
# atividades cuja resposta depende sempre de fato que o formulário não resolve
SEMPRE = {"presentes_hospitalidade": "Presentes, viagens e hospitalidade dependem de quem oferece: verifique se tem interesse em decisão do servidor ou do órgão (inciso VI do art. 5º)."}
EXCETO = {"contencioso e consultas tributárias": ["magisterio", "escritor"], "concursos e capacitação da RFB": ["magisterio"], "pessoas físicas e imposto de renda": ["magisterio", "escritor"]}
for k, r in NUC.items(): re.compile(r)
for _, a, f in TEMAS: re.compile(a), re.compile(f)
ids = {json.loads(f.read_text(encoding="utf8"))["id"]: {v["id"] for v in json.loads(f.read_text(encoding="utf8"))["variantes"]} for f in (pathlib.Path(__file__).resolve().parent / "modelos").glob("*.json")}
assert not set(NUC) - set(ids), set(NUC) - set(ids)
for v in VED: assert v["v"] in ids[v["a"]], v
print("sem núcleo:", sorted(set(ids) - set(NUC)))
(pathlib.Path(__file__).resolve().parent / "juizo.json").write_text(json.dumps({"nucleo": NUC, "sempre": SEMPRE, "vedadas": VED, "temas": [{"nome": n, "a": a, "f": f, **({"exceto": EXCETO[n]} if n in EXCETO else {})} for n, a, f in TEMAS]}, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
