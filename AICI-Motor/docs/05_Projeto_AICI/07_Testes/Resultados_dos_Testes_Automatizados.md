# Resultados dos Testes Automatizados

**Execução:** `python -m pytest -q` na pasta `AICI-Motor` - **22 testes, 22 aprovados, 0 falhas** (ambiente de desenvolvimento: Linux, Python 3.13; novembro/2026).
**Nova execução em 23/12/2026:** 23 testes, 22 aprovados, 1 não executado (`test_backend_chroma`, porque o pacote opcional `chromadb` não estava instalado), 0 falhas.

Os testes usam arquivos temporários e dados **sintéticos** (formulário SeCI fabricado, pareceres de exemplo, embedder e provedor de IA simulados). Não usam o acervo real, nem o Copilot, nem modelos de embeddings reais, nem OCR.

| Teste | O que verifica | Requisitos |
|---|---|---|
| `test_pdf_texto_e_limpeza` | Leitor de PDF | RF011 |
| `test_pdf_sem_texto_avisa_ocr_ausente` | PDF sem texto e OCR ausente | RF011 |
| `test_extrator_formulario_seci` | Extração de fatos do formulário SeCI | RF004, RF012 |
| `test_indexacao_incremental` | Indexação incremental | RF020, RNF023 |
| `test_recuperacao_traz_origem_e_tipos` | Recuperação com origem e motivo | RF001, RF003, RF006 |
| `test_classificador_usa_so_categorias_do_html` | Classificador só usa categorias existentes | RF005, RF022, RNF017 |
| `test_sem_correspondencia_cai_no_generico` | Sem correspondência: modelo genérico | RF005 |
| `test_ia_nunca_recebe_so_o_caso` | A IA nunca recebe só o caso (contexto com marcadores, mascaramento) | RF021, RF027, RNF015 |
| `test_copilot_formatos_e_erros` | Provedor HTTP genérico: formatos e erros | RF023 |
| `test_fluxo_completo_offline` | Fluxo completo sem IA: upload, análise, Word, termo, despacho, indicadores | RF009, RF010, RF013, RF015, RF018, RF019, RF025 |
| `test_api_validacoes_e_token` | Validações da API e token | RNF008, RNF010 |
| `test_cors_do_html_aberto_como_arquivo` | CORS do HTML aberto como arquivo | RNF009 |
| `test_ia_fundamentacao_com_fontes_validadas` | IA automática: fontes validadas, descarte de parágrafo sem fonte, lacunas | RF022, RF027, RNF016 |
| `test_ia_indisponivel_cai_no_extrativo` | Falha da IA volta ao modo extrativo | RNF022 |
| `test_backend_chroma` | Backend vetorial Chroma | RF024 |
| `test_busca_hibrida_acha_o_que_o_bm25_nao_acha` | Busca híbrida BM25 + embeddings | RF024 |
| `test_provedores_configuracao` | Provedores Azure/OpenAI/Mock e fábrica | RF023, RNF002 |
| `test_regras_coger_sempre_no_contexto` | Regras da COGER sempre no contexto | RF021 |
| `test_geracao_exige_validacao_humana` | Geração exige validação humana | RF017, RNF006 |
| `test_auditoria_das_chamadas_de_ia` | Auditoria das chamadas à IA | RF026, RNF003 |
| `test_copilot_chat_assistido` | Modo assistido: prompt, resposta, validação, Word, auditoria | RF033 a RF039 |
| `test_pacote_respeita_limite_e_so_vale_citar_o_que_foi_enviado` | Limite do prompt e fontes que não couberam | RF035, RF036 |
| `test_precedentes_cgu_um_trecho_por_caso` | Precedentes da CGU: um trecho por caso, com órgão e resultado no título | RF053 |

## Gerador HTML, versão 2 (navegador)

**Execução:** 23/12/2026, na raiz do repositório; Linux, Node.js 22.24, Playwright 1.63 com Chromium. Dados fictícios (`parecer/testes/consulta_ficticia.txt`); nenhuma consulta real e nenhum Copilot real.

| Script | Resultado |
|---|---|
| `node parecer/testes/uso_v2.js` | **50 testes, 0 falhas** |
| `node parecer/testes/regressao_v1.js` | **230 situações comparadas, 0 diferentes** |

A regressão compara o texto do parecer de cada situação das 68 atividades (163 situações dos modelos e 67 opções "Nenhuma destas") na versão 1 e na versão 2, com os mesmos dados. Ela desconsidera uma única diferença esperada: a dica do campo de fundamentos, que na versão 1 cita a aba "Análise Inteligente".

| Teste de `uso_v2.js` | O que verifica | Requisitos |
|---|---|---|
| arquivo: preenche, sugere a situação geral e pede só o que falta | Leitura, sugestão com trecho destacado, 3 situações e "ver todas", até 8 campos pedidos (na execução, 6), altura do formulário (2.599 px) | RF064, RF066 a RF068 |
| quadro: digitar preenche o parecer sem perder o foco nem o campo | "Falta preencher"; signatários e cidade só uma vez | RF066 |
| rascunho: fechar e reabrir devolve tudo | Retomada com o mesmo texto | RF070 |
| novo formulário não mistura os dados de dois servidores | Dois casos separados e reabertura do primeiro | RF071 |
| arquivo ilegível não apaga o caso aberto | Erro de leitura | RF071 |
| arrastar e soltar | Leitura por arraste | RF065 |
| desfazer e refazer: situação, campos e ementa | Histórico de mudanças | RF074 |
| prévia: editar, dividir, preencher depois, cancelar, restaurar e levar ao Word | Edição na prévia, aviso de origem alterada e conteúdo do Word | RF075 |
| prévia: a conclusão editada não sobrevive à troca do resultado | Conclusão coerente com o resultado escolhido | RF075 |
| ementa editada é mantida na troca, com aviso | Ementa | RF060, RF075 |
| dever retirado na prévia refaz as letras | Lista de deveres e desfazer | RF074, RF075 |
| várias atividades: cada item recebe sugestão da sua própria atividade | Itens a), b), c): magistério, síndico e advocacia | RF069 |
| favoritos | Favorito mantido após recarregar | RF076 |
| usar como base: mesmo modelo, nada do servidor anterior | Reaproveitamento sem dados pessoais | RF073 |
| tempos: registra sem o nome e exporta | Registro e CSV de 14 colunas | RF077 |
| não guardar: apaga tudo, avisa ao trocar de caso | Prazo zero | RF072 |
| apagar o caso aberto não o ressuscita; vencidos somem | Exclusão individual e prazo | RF071, RF072 |
| navegador sem armazenamento: funciona e avisa | Armazenamento bloqueado | RF070, RNF043 |
| Copilot: etapas 1 e 2 e retorno ao modelo | Respostas simuladas; prompt da etapa 1 sem nome e matrícula; parágrafo sem fonte descartado | RF041 a RF043, RF048, RF049 |
| Termo de Compromisso e motor | Geração do Termo e abertura da tela do motor (sem motor ligado) | RF018, RF064 |
| celular: sem rolagem lateral e com botões à mão | Tela de 390 px, simulada | RNF043 |
| situação sugerida em pedidos típicos | 16 pedidos fictícios com a situação esperada | RF068 |
| situação sugerida: negações e palavras soltas não mudam a conclusão | 41 frases de `parecer/testes/situacoes.json` (ex.: "não será voluntário", "advogar para aposentados") | RF068 |
| consulta que fala em gerência não passa como sócio sem gerência | Aviso na Conferência | RF068 |
| 17 testes "defeito: ..." | Um para cada defeito da revisão independente, descritos abaixo | RF066 a RF077 |
| 9 testes "2ª rodada: ..." | Um para cada grupo de defeitos da segunda rodada | RF066 a RF077 |

### Revisão independente (23/12/2026)
Um teste de uso exploratório e uma revisão de código, feitos em separado sobre a primeira montagem da versão 2, encontraram defeitos que os 22 testes iniciais não cobriam. Os principais, todos corrigidos e com teste próprio (rodados na montagem anterior, os testes de defeito falham):
- texto colado, ou dados digitados à mão, de um servidor misturados aos de outro;
- Word gerado sem a edição que ainda estava aberta na prévia;
- em pedido com itens, conclusão da atividade principal aplicada às demais, ementa contraditória e atividade não reconhecida com conclusão favorável;
- edição de um item copiada para outro item de texto parecido;
- trabalho perdido com o mesmo caso em duas abas, e caso apagado que voltava a ser guardado;
- situação sugerida por palavra solta ou negada, com conclusão jurídica diferente;
- cargo de fora da carreira tratado como Auditor-Fiscal; tratamento e nome errados;
- campo pendente ausente do quadro "Falta preencher".

Uma segunda rodada, sobre a versão corrigida, achou outros pontos, também corrigidos e testados: fundamentação da atividade principal que citava as demais como compatíveis; ementa contraditória com duas atividades incluídas; caso novo aberto ao reidentificar o mesmo servidor; listas numeradas ou com traços; item que fala em gerir empresa ou exercer o comércio, que agora fica pendente. As correções da segunda rodada foram verificadas pelos testes automáticos, sem uma terceira rodada independente.

**Dois desses defeitos foram reproduzidos também na versão 1**, que segue congelada: em pedido com itens a), b), c), os itens recebem a conclusão da atividade principal (no teste, "advogar para particulares contra a União" saiu como "não configura conflito"); e o cargo de fora da carreira sai como Auditor-Fiscal. **Quem testa a versão 1 deve conferir a conclusão de cada item e o cargo.** Os demais não foram verificados nela.

**Verificado à parte, fora dos scripts (23/12/2026):** dois formulários reais do SeCI em PDF (um com texto, outro lido por OCR), com nome, matrícula, cargo, tipo e respostas 1 a 9 nos campos certos; Word dos dois casos aberto no LibreOffice e conferido visualmente; e as versões 1 e 2, abertas da mesma pasta, leram o mesmo armazenamento do navegador.

## Verificações complementares (fora do pytest)

| Verificação | Resultado |
|---|---|
| Aba "Análise Inteligente" ponta a ponta no Chromium contra o motor real: teste de conexão, upload, análise, escolha de conclusão, Word, revisão, aplicar no gerador, indicadores, Copilot assistido (prompt, contexto, resposta válida, resposta inválida) | Sem erros |
| **Modo local** (sem motor) no Chromium: análise do PDF, fatos, atividade, prompt (7.500 caracteres, sem vazamento de nome, CPF ou matrícula), resposta com fonte válida e fonte inventada (a inventada descartada), nome do servidor reposto no texto, aviso na conferência, Word gerado, remoção e nova análise | Sem erros |
| **Biblioteca conectada no modo local** (pasta sintética com PDF, DOCX, TXT; `_Duplicados_Revisar` e `05_Projeto_AICI` ignoradas): indexação, pareceres/precedentes na tela, trechos no prompt como [A1] com fonte, nome de outro servidor mascarado, índice mantido após recarregar a página | Sem erros |
| **Etapa 1 do Copilot no modo local:** prompt (≈ 6.000 caracteres, com a lista de categorias, sem identificadores), resposta com atividade válida, categoria inventada descartada, inciso inexistente descartado, termos que elevam um parecer da 3ª para a 1ª posição (6,3 -> 22,2), incisos marcados no parecer, entendimento levado ao prompt da etapa 2, termos editáveis, descarte do entendimento | Sem erros |
| **OCR no gerador HTML:** PDF real sem texto selecionável (impressão do SeCI/SERPRO, texto em vetor, 2 páginas): lido em cerca de 10 s; nome, matrícula, protocolo, tipo, cargo (Analista-Tributário) e respostas 1 a 10 corretos, após ajustar a segmentação da página (o modo padrão perdia respostas curtas como "Não") | Sem erros |
| **Recomendador de atividade e situação:** caso real "palestras e aulas sobre IRPF" (antes: declaração de IRPF em 1º lugar): Palestras em 1º (3 precedentes), Magistério e Cursos entre as opções; auto-avaliação com as situações dos modelos: 155 de 160 na 1ª posição (antes 140) e 160 de 160 nas 3 primeiras (antes 151). **A auto-avaliação é circular**; a medição de verdade depende de consultas reais no piloto | Sem erros |
| **Medição do recomendador com dados reais da COGER** (476 descritores de pareceres, 119 temas rotulados): 1ª sugestão correta em 76,3% e entre as 3 primeiras em 86,8% (validação cruzada, casos não vistos); antes do vocabulário aprendido, 73,7% e 84,9%. Os descritores são nomes de arquivo, curtos e com nomes de pessoas; consultas completas do SeCI devem ir melhor, mas isso não foi medido | Registrado |
| Formulário real do SeCI (um exemplar): extração de servidor, cargo, matrícula, protocolo, respostas 1 a 10; classificação "conteúdo digital" | Correta |
| Word do motor convertido em PDF e conferido visualmente (cabeçalho, ementa, parágrafos numerados, deveres, conclusão, assinaturas, campos pendentes em amarelo) | Aderente ao padrão |
| Medições de tempo (base de 189 trechos, sem IA): leitura 0,02-0,03 s; análise 0,01-0,25 s; Word cerca de 0,1 s | Registradas (não representam o acervo real) |

## Lacunas de teste

Copilot Chat real (motor e modo local); modo local da versão 1 sem teste automatizado (só verificação no navegador); na versão 2, sugestão de situação com consultas reais, leitura de PDF e OCR nos scripts (eles usam arquivo TXT), biblioteca conectada, uso em aparelho celular real; modelos de embeddings reais; OCR do motor (EasyOCR) e OCR do gerador com outros tipos de PDF (digitalizado em baixa resolução, torto); carga com o acervo completo; Windows e Edge; segurança (varredura e intrusão); acurácia com casos reais (piloto).
