# Plano de Testes - v02

**Versão 0.4 - dezembro/2026.** Substitui a v01. Resultados dos testes automatizados: `Resultados_dos_Testes_Automatizados.md`.

## 1. Objetivo

Validar a qualidade técnica do AICI e a qualidade das respostas (precisão dos precedentes, acerto da classificação, utilidade da minuta), em três níveis: testes automatizados (técnicos), verificações no navegador e **piloto com casos reais** (qualidade).

## 2. Níveis de teste

| Nível | O que cobre | Quem executa | Situação |
|---|---|---|---|
| Automatizado | Leitura de PDF, extração de fatos, indexação, recuperação, classificação, contexto e provedores de IA, modo assistido, API, geração de Word, segurança básica | Desenvolvimento (`python -m pytest -q`) | 23 testes: 22 passando e 1 não executado sem o pacote opcional Chroma (23/12/2026) |
| Verificação no navegador | Aba "Análise Inteligente" ponta a ponta contra o motor real (upload, decisão, Word, Copilot assistido, indicadores) e o gerador offline | Desenvolvimento (Chromium) | Realizada |
| Automatizado, gerador versão 2 | Uso da tela única com consulta fictícia (preenchimento, casos guardados, edição na prévia, Word, Termo, Copilot simulado, situações sugeridas) e comparação do texto com a versão 1 | Desenvolvimento (`node parecer/testes/uso_v2.js` e `node parecer/testes/regressao_v1.js`) | 41 testes passando; 230 situações sem diferença |
| Teste com pareceristas, versão 1 | Uso da versão 1 do gerador, congelada | Pareceristas | Em andamento até 31/12/2026 |
| Aceitação (piloto) | Qualidade das respostas com consultas reais | Pareceristas, Coordenação, Curador | **Pendente** |
| Segurança | Varredura de vulnerabilidades e teste de intrusão | TI | **Pendente** |
| Ambiente institucional | Instalação e execução em Windows/Edge e no servidor da RFB | TI | **Pendente** |

## 3. Cenários de aceitação (piloto)

Para cada cenário: entrada, resultado esperado e critério.

| # | Cenário | Entrada | Resultado esperado | Critério |
|---|---|---|---|---|
| C1 | Docência em instituição privada | Consulta de servidor para lecionar em curso superior privado | Recupera precedentes de docência/magistério; enquadra em magistério; sugere ressalvas de horário e informação privilegiada | Atividade correta; ≥ 3 de 4 precedentes aplicáveis |
| C2 | Participação em conselho de administração | Consulta para integrar conselho de administração de empresa privada | Aponta os principais riscos (art. 5º, II e III, da Lei nº 12.813/2013) e precedentes de conselhos | Riscos apontados; conclusão coerente com a base |
| C3 | Síndico de condomínio | Consulta para ser síndico do próprio condomínio | Apresenta os compromissos normalmente utilizados; Termo de Compromisso | Compromissos corretos; Termo gerado |
| C4 | Advocacia | Consulta de servidor que pretende advogar | Identifica o conflito potencial e as vedações aplicáveis | Conflito identificado; encaminhamento correto |
| C5 | Atividade de comércio/afiliado digital | Pedido para vender produtos digitais por plataforma | Reconhece a questão do exercício de comércio (art. 117, X, da Lei nº 8.112/1990) | Fundamentação cita o dispositivo correto |
| C6 | Várias atividades no mesmo pedido | Pedido com 2 ou 3 atividades | Conclusão única agrupada; fundamentos por atividade | Coerência da conclusão |
| C7 | Atividade fora das categorias | Atividade incomum | Usa o modelo genérico com baixa confiança e avisa | Aviso presente; nada inventado |
| C8 | PDF digitalizado | PDF sem texto | Aviso (ou OCR, se instalado) | Sem falha; mensagem clara |
| C9 | Conclusão divergente do modelo | Parecerista troca a conclusão sugerida | Conclusão e ementa mudam; aviso para revisar os fundamentos | Aviso presente |
| C10 | Resposta do Copilot com fonte inventada | Colar resposta com marcador inexistente | Parágrafo descartado; aviso | Nenhum fundamento sem origem na minuta |
| C11 | Resposta do Copilot fora do formato | Colar texto sem JSON | Recusa com orientação | Mensagem clara |
| C13 | Etapa 1 do Copilot | Caso com vocabulário diferente do dos pareceres (ex.: "professor universitário" x "magistério"); aplicar a resposta da etapa 1 | Termos refazem a busca; atividade fora da lista é descartada; parecerista confirma | Precisão dos precedentes **com** a etapa 1 maior ou igual à **sem** ela, nos mesmos casos; registrar o tempo adicional |
| C14 | Uso da versão 2 sem ajuda | Parecerista novo, com o Manual do Usuário e uma consulta | Do formulário ao Word sem apoio | Parecer completo; dúvidas registradas |
| C15 | Pedido com itens a), b), c) de atividades diferentes (versão 2) | Consulta com 2 ou 3 itens | Cada item recebe a sugestão da sua atividade; fundamentos incluídos a pedido | Sugestão correta por item; nenhuma conclusão sem fundamento |
| C16 | Situação específica (versão 2) | Consultas com e sem o traço (ex.: teletrabalho) | A específica só aparece como sugerida quando o traço está no pedido | Situação sugerida igual à escolhida pelo parecerista; registrar as trocas |
| C17 | Guarda dos casos (versão 2) | Fechar e reabrir; mudar o prazo; não guardar; apagar | Retomada fiel; casos apagados não reaparecem | Nenhum dado de um servidor no parecer de outro |
| C12 | Tentativa de gerar sem revisão | Chamar a geração sem validação | Recusada (HTTP 422) | Bloqueio na tela e na API |

## 4. Protocolo de medição

| Métrica | Amostra | Procedimento | Meta |
|---|---|---|---|
| Classificação | Todas as consultas do piloto (sugestão: ≥ 30) | Comparar a 1ª candidata com a atividade confirmada | ≥ 85% |
| Precisão dos precedentes | Idem | O parecerista marca os aplicáveis entre os 4 primeiros | ≥ 80% |
| Tempo de localização | Subamostra pareada | Cronometrar com e sem o AICI. Na versão 2, usar também o registro de tempos (CSV), que mede a elaboração até o Word, não só a localização | Redução > 50% |
| Satisfação | Todos os pareceristas | Questionário 1 a 5 | ≥ 4 |
| Fundamentação do Copilot | Casos com o modo assistido | % aproveitado / descartado; alucinações | Registrar |

Casos-teste devem usar consultas reais **tratadas conforme a política de dados**; consultas sintéticas servem apenas para testes técnicos.

## 5. Critérios de entrada e saída

- **Entrada:** pré-requisitos do Plano de Implantação (Documento 10, item 2) atendidos e testes automatizados passando.
- **Saída:** metas medidas e relatadas ao patrocinador, à Cotec e ao curador; incidentes tratados.

## 6. Ambiente de teste

- Automatizado: qualquer máquina com Python 3.12+ e `requirements.txt`; os testes usam arquivos temporários e dados sintéticos (não usam o acervo real).
- Automatizado, gerador versão 2: Node.js, Playwright com Chromium e `unzip` (Documento 09, item 6.3); dados fictícios.
- Piloto: ambiente institucional definido pela Cotec.

## 7. Riscos dos testes

Amostra pequena ou enviesada; consultas reais com dados pessoais (tratar conforme a política); resposta do Copilot variar entre execuções (registrar a versão e a data).
