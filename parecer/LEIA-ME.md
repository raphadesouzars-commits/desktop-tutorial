# Gerador de parecer – conflito de interesses

O arquivo `gerador-parecer-conflito-v2.html` (na raiz) é montado a partir desta pasta. A versão 1
(`gerador-parecer-conflito.html`) está congelada durante o teste com os pareceristas (até 31/12/2026) e não é refeita pelo build.

- `app.src.html` – tela, prévia e geração do Word
- `app.casos.js` – casos guardados, desfazer, quadro "Falta preencher", edição na prévia, favoritos e tempos
- `app.ficha.js` – ficha do pedido preparada com o Copilot antes da análise
- `app.juizo.js` e `juizo.json` – o que o gerador presume e o que deixa para o parecerista (regras editadas em `gerar_juizo.py`)
- `novos_modelos.py` – gera os modelos de redação nova, sem parecer da COGER de referência (**a validar pela COGER**)
- `situacoes_tracos.json` – expressões que indicam cada situação específica
- `testes/` – `node parecer/testes/uso_v2.js` (uso) e `node parecer/testes/regressao_v1.js` (texto igual ao da versão 1)
- `modelos/*.json` – um arquivo por atividade, com uma variante por conclusão/situação
- `cabecalho.jpg` – imagem padrão do cabeçalho
- `build.py` – junta tudo em um arquivo único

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
PDF digitalizado (imagem) e arquivos `.doc` antigos não são lidos.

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
