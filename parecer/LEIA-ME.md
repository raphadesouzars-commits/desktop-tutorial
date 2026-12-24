# Gerador de parecer – conflito de interesses

O arquivo `gerador-parecer-conflito-v2.html` (na raiz) é montado a partir desta pasta. A versão 1
(`gerador-parecer-conflito.html`) está congelada durante o teste com os pareceristas (até 31/12/2026) e não é refeita pelo build.

- `app.src.html` – tela, prévia e geração do Word
- `app.casos.js` – casos guardados, desfazer, quadro "Falta preencher", edição na prévia, favoritos e tempos
- `app.ficha.js` – ficha do pedido preparada com o Copilot antes da análise
- `app.texto.js` – montagem do texto: nome da atividade, blocos por atividade, ementa, retorno à Cogep
- `correcoes_texto.json` – correções de português feitas em textos autênticos (usadas pela regressão)
- `app.logica.js` – lógica para casos sem antecedente e decisões da CGU para outros órgãos
- `app.juizo.js` e `juizo.json` – o que o gerador presume e o que deixa para o parecerista (regras editadas em `gerar_juizo.py`)
- `novos_modelos.py` – gera os modelos de redação nova, sem parecer da COGER de referência (**a validar pela COGER**)
- `situacoes_tracos.json` – expressões que indicam cada situação específica
- `testes/` – `node parecer/testes/uso_v2.js` (uso) e `node parecer/testes/regressao_v1.js` (texto igual ao da versão 1)
- `modelos/*.json` – um arquivo por atividade, com uma variante por conclusão/situação
- `cabecalho.jpg` – imagem padrão do cabeçalho
- `build.py` – junta tudo em um arquivo único
- `documentacao/` – documentação técnica para a Cotec (hospedagem, dados, segurança, publicação)
- `manual/` – manual do primeiro uso

Para incluir ou corrigir um modelo, edite ou crie um JSON em `modelos/` (copie um existente) e rode:

    python3 parecer/build.py

Marcadores aceitos no texto: `{{nome}}`, `{{cargo}}`, `{{cargo_sigla}}`, `{{unidade}}`, `{{matricula}}`,
`{{portaria_curta}}`, `{{orgao_corregedoria}}`, `{{g:masculino|feminino}}` e os campos declarados em `campos`.
`**negrito**` e `*itálico*` também são aceitos.

Os modelos não contêm dados pessoais: nomes, matrículas, processos e entidades dos casos concretos foram
substituídos por campos.

## Quando o gerador não presume a conclusão (versão 2.1)

A conclusão fica "a definir", com o motivo em uma caixa vermelha, quando:

- a atividade não foi reconhecida por uma expressão que a defina (`nucleo`), ou nenhuma situação a descreve;
- a atividade e a função exercida (pergunta 6) tratam do mesmo assunto (`temas`);
- a pergunta 4 indica ligação da pessoa ou empresa com a RFB;
- o pedido envolve orientar particulares sobre a atuação do órgão (fiscalização, redução de imposto, licitações);
- o fundamento do modelo vale só para a Carreira Tributária e Aduaneira e o cargo é outro.

O poder decisório declarado na pergunta 8, sozinho, apenas gera aviso. Depois que o parecerista escolhe, nada muda sozinho.
Também há aviso para mais de uma atividade em texto corrido e pergunta sobre o tratamento quando o formulário não o revela.
Pedido vago recebe a conclusão "Faltam informações". As regras são sinais de texto: não substituem a leitura do caso.

Para mudar uma regra: edite `gerar_juizo.py` e rode `python3 parecer/gerar_juizo.py && python3 parecer/build.py`.

## Numeração das versões

A equipe recebeu a 1.0 e receberá esta como **2.0**, que reúne as versões internas 2.1 a 2.8 descritas abaixo. O número mostrado na tela é o de distribuição.

## Ajustes do teste de primeiro uso (versão 2.8)

- **Conclusão escolhida na lista.** Se o modelo da atividade diz o contrário, os fundamentos passam a ser os da "Análise pela lógica do caso" para aquela conclusão. Se não houver, a Conferência avisa que conclusão e fundamentos se contradizem.
- **Incisos por atividade.** Cada atividade cita os incisos dos próprios fundamentos; aplicar a análise de uma não altera as outras.
- **Campos do modelo.** Com mais de uma atividade, só ficam à vista os campos que entram no texto.
- **"Incluir os fundamentos".** O botão some assim que a atividade entra no parecer.
- **Termo de Compromisso.** Corrige "não se utilizar de minha condição".

## Novas frentes da Receita (versão 2.7)

- **Vocabulário.** Reconhece CBS, IBS e Reforma Tributária, OEA, benefícios e incentivos fiscais, ciência de dados e gestão de riscos.
- **Decreto nº 6.641/2008, com a redação do Decreto nº 13.195/2026.** Em caso de conflito, o parecer cita a atribuição do cargo que coincide com a atividade. O texto foi conferido no site do Planalto.
- **Informação interna.** Nas ressalvas de cursos, livros, conteúdo e pesquisa, veda o uso de minutas e discussões internas ou de critérios de seleção e risco, quando a função dá acesso a eles.
- **Sócio investidor.** A cota permitida pelo art. 117, X, não afasta o conflito quando a empresa atende público alcançado pela função. Quem investe e também trabalha na empresa não é tratado como simples cotista.
- **Consultoria em comércio exterior.** Só usa o texto que cita "contrato juntado aos autos" quando o pedido menciona contrato ou organismo.
- **Conferência.** Avisa quando o servidor fez várias perguntas específicas na pergunta 9.
- **Leitura.** "Matrícula" seguida de outras palavras é lida e também ocultada na versão sem dados pessoais.

## Correções após o teste com cinco casos (versão 2.6)

- **Leitura do formulário.** Aceita rótulos em lista ("* Nome: ...") e perguntas com redação próxima da oficial, desde que numeradas.
- **Descrição vazia.** Se a pergunta 2 não for lida, a conclusão fica pendente. Antes, o parecer saía favorável.
- **Reconhecimento.** Diretor de empresa, constituição de empresa própria, perícia contábil ou tributária e laudos sobre tributos.
- **Fundamentos.** Sem ficha, cada atividade reconhecida também entra com os seus parágrafos. A conferência avisa quando há conclusão sem fundamento.
- **Pontos acrescentados ao texto.** Administração de empresa em caso de conflito (art. 117, X) e patrocínio de canal por interessado (inciso II).
- **Ficha.** Preenche a relação com o trabalho e os contratantes nos modelos que pedem esses dados.

## Texto no padrão da Receita (versão 2.5)

Base: leitura dos textos autênticos da Coger e de 24 pareceres completos.

- **Uma análise por atividade**, com subtítulo (II.1, II.2…). O art. 5º é transcrito uma vez.
- **Ementa** com um parágrafo por resultado. Atividades com incisos diferentes ficam em parágrafos diferentes.
- **Nome da atividade** em forma nominal ("aulas particulares de matemática"). Vem da ficha e pode ser editado.
- **Fatos do caso.** A ficha traz a relação com a função, o interesse na RFB e a alegação do servidor. As frases são editáveis e entram nos fundamentos. Frase com opinião sobre conflito ou citação de lei é descartada.
- **Mesmos incisos** nos fundamentos, na ementa e na conclusão, quando o texto vem da lógica.
- **Modelo que narra outro caso** (ex.: exposição de artes para escultura em festas) é substituído por fundamentos do pedido, com aviso na conferência. Só ocorre com ficha.
- **Informação insuficiente** gera retorno à Cogep, com o que falta esclarecer.
- **Sem remessa à CGU.** O encaminhamento é à Comissão de Ética da RFB. O texto pode ser alterado nas configurações.
- **Trecho com dado opcional em branco** é omitido, com aviso.

Os textos marcados como redação nova ainda dependem de validação da Coger.

## Lógica para casos sem antecedente (versão 2.4)

`app.logica.js`. Quando nenhum modelo decide, o gerador cruza a natureza do trabalho, a matéria da Receita, quem paga e a função exercida.

- **Origem:** leitura de 472 casos públicos da CGU com o resultado à vista (58 da Receita), da Lei 12.813, da Lei 8.112 e do Manual da CGU.
- **Regra central:** nega-se quando o risco está no núcleo da atividade; ressalva-se quando a parte que toca o órgão pode ser retirada.
- **Proposta ou hipóteses:** só propõe conclusão com base firme. Fato desconhecido que mudaria o resultado impede propor autorização; sem a ficha, autorização nunca é proposta.
- **No parecer:** nada entra sem o clique em "Usar no parecer". Os parágrafos saem sozinhos se a conclusão daquela atividade mudar.
- **Casos parecidos:** `precedentes_outros.json.gz` traz 2.088 decisões da CGU para outros órgãos (`atualizar_precedentes.py` refaz o arquivo). Só carrega quando a lista é aberta.

Medição em provas não vistas durante o ajuste (dezembro de 2026):

| Prova | Resultado |
|---|---|
| 49 casos reais da Receita decididos pela CGU, só resumo, protótipo da regra | 29 com o resultado exato; nas respostas de confiança alta, 26 de 35 |
| 40 consultas incomuns (54 atividades), com ficha, gabarito escrito por IA | 29 certas sem a lógica; 41 com ela, em 47 respondidas |

As falhas vistas nessas provas foram corrigidas depois; os números são os de antes da correção.

## Ficha do pedido, antes da análise (versão 2.3)

`app.ficha.js`. O Copilot separa atividades, papel, para quem, relação com a RFB, função atual e assuntos; não opina sobre conflito.
O parecerista confere e clica em "Usar na análise". A partir daí, `base()` e `itensDoPedido()` entregam a ficha às regras, e o
relatório continua com as respostas originais. Cada fato traz um trecho do pedido, que o gerador procura no formulário.
Há dois prompts: com o texto do pedido ou para anexar o arquivo no Copilot (formulário digitalizado), que devolve também as respostas.
O pedido segue com os dados do servidor: usar só o Copilot Chat corporativo.

## Revisão com o Copilot Chat, depois da análise (versão 2.2)

O texto do modelo não é substituído. O prompt leva o caso, o art. 5º inteiro, o modelo (parágrafos inteiros, até o limite) e
precedentes, se couberem. O Copilot devolve até três parágrafos sobre o caso concreto e uma lista de pontos de revisão.
Só entram no parecer os parágrafos marcados pelo parecerista, depois do texto do modelo. O gerador avisa quando um parágrafo
cita norma ou parecer que não foi enviado, parece contrariar a conclusão ou quando o caso mudou depois da resposta.
Instruções em `LOC_SISTEMA` e montagem em `locContexto`, em `app.src.html`.

## Precedentes da CGU

`precedentes_cgu.json` guarda as ementas públicas da Busca de Precedentes do SeCI (https://seci.cgu.gov.br/busca/)
para a RFB, respondidas nos últimos 3 anos. Para atualizar:

    python3 parecer/atualizar_precedentes.py && python3 parecer/build.py

## Formulário SeCI

A tela separa o texto colado nas 10 perguntas do formulário SeCI. A pergunta 10 define se a demanda é consulta ou
pedido de autorização; as respostas 7, 8 e 4 geram alertas sobre os incisos I, II e VII do art. 5º da Lei 12.813/2013.

## Envio do formulário preenchido

No passo 1 é possível enviar o formulário do servidor em PDF, DOCX, ODT ou TXT. A leitura é feita no navegador,
sem internet. O PDF é lido com a biblioteca pdf.js 3.11.174 (licença Apache-2.0, em `vendor/`), embutida no HTML.
PDF digitalizado (imagem) é lido por OCR no próprio navegador, com mais demora e risco de erro. Arquivos `.doc` antigos não são lidos.

## Estrutura do parecer

Segue o padrão dos pareceres Coger/GNP de 2023: I. Relatório (parágrafos iniciais e formulário, com as respostas
entre aspas), II. Fundamentos (modelo da atividade, lista "Em resumo, o servidor deve" e registro de nova consulta)
e III. Conclusão (conclusão e encaminhamento). A lista de deveres está em `DEVERES`, em `app.src.html`.

## Várias atividades e conferência

No passo 2, "Adicionar outra atividade ao mesmo parecer" junta os fundamentos de mais de um modelo: a ementa é
composta, cada atividade ganha um parágrafo de abertura, fundamentos idênticos entram uma vez só e as conclusões
ficam em sequência na seção III. O painel "Conferência", acima da prévia, aponta incoerências entre as respostas
do formulário, o modelo escolhido, os precedentes da CGU e as opções marcadas (função `conferir` em `app.src.html`).

## Termo de Compromisso

Em conclusões que autorizam com ressalvas, o parecer condiciona a autorização à assinatura de Termo de Compromisso
e o botão "Gerar Termo de Compromisso" produz o documento (.docx) pronto para assinatura: identificação do servidor,
deveres gerais marcados, compromissos específicos digitados no passo 3, ciência da chefia e recebimento pela
Comissão de Ética. A redação do Termo está na função `blocosTermo`, em `app.src.html`.
