# Manual do Usuário - AICI

**Para:** pareceristas da COGER. **Versão 0.4 - dezembro/2026.**

## 1. O que o AICI faz (e o que não faz)

O AICI lê o PDF da consulta do SeCI, mostra os fatos, sugere a atividade, procura pareceres, precedentes e normativos parecidos e monta uma **minuta** de parecer com a origem de cada parágrafo. **Quem decide é você.** O AICI não assina, não emite o parecer e não altera a biblioteca.

### Qual versão usar

| Versão | Arquivo | Situação | Onde está neste manual |
|---|---|---|---|
| **1** | `gerador-parecer-conflito.html` | Em teste com os pareceristas até **31/12/2026**. Está congelada: não recebe mudanças durante o teste | Item 4 |
| **2** | `gerador-parecer-conflito-v2.html` | Pronta, a distribuir depois do teste da versão 1 | Item 3 |

Se você participa do teste, use a **versão 1** até o fim dele, para que todos avaliem a mesma ferramenta. A versão 2 mostra "versão 2.0" ao lado do título; a versão 1 não mostra número de versão e tem duas abas. As duas funcionam sem instalar nada e sem internet, com os mesmos modelos de parecer. Os itens 1, 2 e 5 a 8 valem para as duas.

**O que muda na versão 2:** tudo em uma tela só; os casos ficam guardados no navegador por um prazo que você escolhe; dá para desfazer, editar o texto na própria prévia e reaproveitar um parecer anterior.

## 2. Regras de uso seguro (leia antes)

1. **Use apenas o Copilot Chat da sua conta corporativa da RFB** (acessível pela conta corporativa, integrado ao Microsoft 365). Não cole o prompt do AICI em outro serviço de IA, nem em conta pessoal.
2. O uso do Copilot Chat com dados protegidos foi autorizado pelo CTSI **sob condições de segurança**: siga as orientações da Cotec.
3. **Você responde** pelas informações que envia à IA, por revisar o resultado e por justificar o uso (Portaria RFB nº 647/2026, art. 17).
4. Confira **sempre** fatos, enquadramento, fontes e conclusão. A IA pode errar ou inventar; o AICI descarta o que não tem fonte, mas não substitui a sua leitura.
5. Se perceber **alucinação, viés ou resultado estranho**, comunique ao canal oficial da Cotec (art. 18).
6. Não envie ao AICI arquivos que não sejam consultas do SeCI.

## 3. Versão 2: passo a passo

### 3.1 A tela
Abra o `gerador-parecer-conflito-v2.html` no navegador. À **esquerda** ficam os cartões, na ordem de uso; à **direita**, a prévia do parecer, que muda enquanto você preenche. No alto há dois botões: **Meus pareceres** e **Configurações**. Acima da prévia ficam **Gerar Word**, **Termo de Compromisso** (quando cabe), **Copiar texto**, desfazer (**↶**), refazer (**↷**) e **Nova análise**.

**Na primeira vez**, abra **Configurações** e confira sigla, normas citadas, assinaturas e despachos. Ficam salvos neste navegador.

**O caminho mais curto:** arraste o formulário, preencha o que falta, confira a atividade e a situação, leia a prévia e clique em **Gerar Word**.

### 3.2 Cartão 1 - Consulta recebida
1. **Arraste o formulário do SeCI** para qualquer ponto da tela, ou clique na área tracejada para escolher o arquivo. Aceita PDF, DOCX, ODT ou TXT, um por vez.
2. Confira a linha que aparece embaixo: ela diz quantas perguntas foram reconhecidas e quais dados foram preenchidos.
3. Se não tiver o arquivo, abra **Ou cole o texto da consulta**, cole e clique em **Preencher a partir do texto**.
4. Leia os avisos em destaque. Eles aparecem quando o servidor declarou acesso a informação sigilosa (pergunta 7), poder decisório (pergunta 8) ou vínculo da entidade com o órgão (pergunta 4).

PDF sem texto selecionável, como a **impressão da solicitação** do SeCI, é lido por **OCR** no próprio navegador, sem internet. Demora mais, e a tela avisa: "Texto lido por OCR, pode ter erros: confira nome, matrícula, protocolo e respostas".

Enviar outro formulário começa **outro caso**; o anterior fica em **Meus pareceres**. Os dados de dois servidores não se misturam. Se o arquivo não puder ser lido, o caso aberto continua como estava.

### 3.3 Cartão 2 - Falta preencher
Aparece depois que há uma atividade escolhida e mostra **só o que o arquivo não trouxe**, em geral nº do parecer, processo, unidade de lotação, nomes dos signatários e cidade da assinatura do Termo. O número entre parênteses diz quantos campos faltam; no fim, o título vira **Tudo preenchido**.

- O que você digita aqui já entra no parecer e nos **Dados do parecer** (cartão 4).
- Os nomes dos signatários e a cidade ficam salvos neste navegador e só são pedidos uma vez.
- Acima da prévia, **"Falta preencher (clique para ir ao campo)"** leva direto a cada campo pendente. Na prévia, eles aparecem entre colchetes e em amarelo.

### 3.4 Cartão 3 - Atividade e situação
1. **Atividade.** O gerador escolhe uma e a marca como **"sugerida pelo texto"**. Em **"Por que esta sugestão?"** aparece o trecho da consulta que levou a ela, com as palavras destacadas, e quantos precedentes parecidos existem.
   - Se estiver errada, clique em uma das **"Outras possíveis"** ou abra **Trocar a atividade** e procure na lista (há um filtro).
   - Se aparecer o aviso "Outra atividade ficou muito próxima", compare as duas antes de seguir.
2. **Situação.** São mostradas as **3 mais próximas** do caso; a indicada traz a marca **"sugerida"**. **Ver todas as N situações** abre as demais. Leia a descrição e confira se ela retrata o caso.
   - Nas atividades que têm situação geral e situações específicas mapeadas, a específica (por exemplo, magistério **em teletrabalho**) só é sugerida quando o pedido traz esse traço. Sem ele, vem a geral. O que o servidor nega ("não será voluntário") não conta. Se você sabe de algo que o servidor não escreveu, escolha à mão.
   - Quando a situação sugerida tem conclusão diferente da situação comum da atividade, aparece um aviso com a expressão que levou a ela. **Confira antes de seguir.**
   - Nenhuma serve? Clique em **"Nenhuma destas: redigir com base no caso"**. O parecer sai com a estrutura padrão e você escreve os fundamentos.
   - A **estrela** (☆) guarda a situação nos favoritos: ela passa a aparecer em **★ Favoritos**, no alto da lista de atividades.
3. **Conclusão do caso concreto** (pedido com uma só atividade). Só mude se a conclusão do seu caso for diferente da do modelo. Nesse caso, revise os fundamentos para que a sustentem.

A sugestão é um ponto de partida, não um enquadramento. **Quem escolhe é você.**

### 3.5 Pedido com várias atividades
- **Itens a), b), c) na pergunta 2:** aparece **"Conclusão por atividade do pedido"**. Cada item recebe a sugestão **da sua própria atividade**, com a indicação "Sugestão, a confirmar" e o parecer de origem. Confira item por item e ajuste se preciso: *sem conflito*, *com ressalvas*, *risco relevante*, *impedimento de outra ordem* (informe o fundamento) ou *não analisada neste parecer*. A ementa acompanha essas escolhas.
- **Atividade não reconhecida:** o gerador não presume conclusão. O mesmo vale para item que fala em gerir empresa ou exercer o comércio (art. 117, X, da Lei nº 8.112/1990). O item fica pendente em **Falta preencher** até você escolher.
- Nesses pedidos não há conclusão geral: ela é escolhida item a item, e mudar um item não altera os outros.
- Se o item é de atividade diferente da principal, clique em **"＋ incluir os fundamentos dessa atividade no parecer"**. **Sem isso, a conclusão trata do item, mas os fundamentos dele não entram no texto.**
- O Termo e o parágrafo de autorização citam só as atividades autorizadas. Para uma conclusão única, desmarque **"Tratar cada atividade na conclusão"**.
- **Pedido sem itens:** use **"A consulta trata de mais de uma atividade?"** ou **"＋ Adicionar outra atividade ao mesmo parecer"**.

### 3.6 Precedentes, biblioteca e Copilot (opcionais)
- **Precedentes e biblioteca:** abra o cartão, leia os precedentes da CGU parecidos e marque **citar** nos que quiser levar ao parecer. O filtro pesquisa em todos.
- **Biblioteca da COGER (opcional)**, no mesmo cartão: escolha a pasta sincronizada do SharePoint que contém `01_Pareceres_Emitidos`, `02_Precedentes` e `03_Normativos`. O navegador pergunta se pode "carregar" os arquivos: confirme, nada sai do computador. O índice fica neste navegador; **Esquecer biblioteca** o apaga. O que entra e o que fica de fora está no item 4.1, passos 3 a 6.
- **Fundamentação com o Copilot Chat - opcional:** leia antes o item 2 e use só a conta corporativa da RFB. São duas etapas, e a primeira pode ser pulada:
  1. **Etapa 1: entender o caso.** Clique em **1. Gerar prompt da etapa 1**, copie, cole no Copilot Chat, traga a resposta inteira (JSON) e clique em **Aplicar entendimento**. Aparece o quadro **Entendimento do Copilot**, com a atividade sugerida, incisos, termos de busca editáveis e pontos de atenção. A atividade e os incisos só entram no parecer se você clicar (**Usar esta atividade**, **Marcar no parecer**). **Descartar entendimento** desfaz.
  2. **Etapa 2: redigir a fundamentação.** Confira o limite de caracteres, clique em **1. Gerar prompt**, copie (no modo com arquivo, use também **Baixar contexto_AICI.md**), cole no Copilot Chat, traga a resposta inteira e clique em **Aplicar resposta ao parecer**. Parágrafo sem fonte válida é descartado. **Remover fundamentação do Copilot** volta ao texto do modelo.

O prompt sai sem CPF, matrícula, telefone, e-mail e nome do servidor, mas o texto livre pode trazer outros dados: leia antes de colar. As mensagens de erro mais comuns estão no item 5.5.

### 3.7 Cartão 4 - Dados do parecer
Confira o que foi preenchido. Só abra o que precisar:

| Parte | Para quê |
|---|---|
| **Dados do servidor** | Nome, cargo, tratamento ("o servidor" ou "a servidora"), matrícula e unidade de lotação |
| Campos da atividade | Mudam conforme o modelo. Ajuste a redação para que a frase do parecer fique correta |
| **Condicionar a autorização à assinatura de Termo de Compromisso** e **Dados do Termo de Compromisso** | Compromissos específicos (um por linha), cidade e protocolo SeCI |
| **Respostas do formulário SeCI** | Conferir ou corrigir o que foi lido |
| **Ementa do parecer** | Editar; **Restaurar a ementa do modelo** desfaz a edição |
| **Mais opções do parecer** | Equipe, tipo de demanda, encaminhamento à Comissão de Ética, incisos do art. 5º e lista de deveres ("Em resumo, o servidor deve...") |

### 3.8 Revisar e editar na prévia
1. Leia o quadro **Conferência**, acima da prévia: ele aponta incoerências entre as respostas, o modelo e a conclusão. Os avisos orientam; não impedem a geração.
2. **Leia o parecer inteiro.** Para mudar um trecho, clique nele e escreva ali mesmo. **Concluir** (ou Ctrl+Enter, ou clicar fora) grava; **Cancelar** (ou Esc) desiste. Enter cria outro parágrafo, já numerado.
3. **Retirar parágrafo** tira o trecho do parecer; acima da prévia aparece quantos foram retirados e o botão **Restaurar os retirados**. **Voltar ao texto do modelo** desfaz a sua edição; na ementa, o botão é **Restaurar toda a ementa**.
4. Dá para editar assim a ementa, os parágrafos numerados, as citações e os deveres. O cabeçalho, as respostas do servidor e as assinaturas se corrigem nos cartões e em **Configurações**.
   - Se você trocar a situação ou a conclusão, um trecho editado pode sair da tela. O gerador avisa acima da prévia, e ele volta se você retornar à opção anterior.
5. O trecho editado fica com uma marca lateral e vai para o Word. Se você mudar depois um dado que ele usava (o nome, por exemplo), a **Conferência** avisa que o texto de origem mudou: confira.
6. **↶** e **↷** desfazem e refazem as últimas mudanças, inclusive troca de situação e parágrafo retirado. Ao abrir outro caso ou recarregar a página, esse histórico recomeça.

### 3.9 Gerar os documentos
- **Gerar Word** baixa o parecer. O que ainda faltar sai entre colchetes e em amarelo: complete antes de assinar.
- **Termo de Compromisso** aparece quando a conclusão autoriza a atividade. Preencha antes os **Compromissos específicos**.
- Não há bloqueio técnico de revisão no gerador: **a revisão é sua**.
- Mudou algo depois? Gere de novo. O Word já baixado não é atualizado.

### 3.10 Meus pareceres: retomar, reaproveitar e apagar
O gerador guarda o caso sozinho enquanto você trabalha ("Guardado às ..."). Ao abrir de novo, se havia um rascunho, ele oferece **Continuar de onde parei** ou **Agora não**.

Em **Meus pareceres** você pode:
- **Procurar** por nome, número ou atividade. Cada caso aparece como **rascunho**, **Word gerado** ou **alterado depois do Word**;
- **Abrir** um caso como estava;
- **Usar como base:** começa um parecer novo com a mesma atividade, situação, conclusão, opções e precedentes citados, **sem** os dados, as respostas e qualquer texto digitado no caso anterior (compromissos específicos, forma de citar a atividade, parágrafos editados). Depois envie o formulário do novo servidor: o modelo é mantido, e a **Conferência** avisa se o pedido parecer tratar de outra atividade;
- **Apagar** um caso (não dá para desfazer) ou **Apagar todos**.

**Proteção dos dados.** Os casos ficam **só neste navegador e neste computador**, com os dados do servidor e sem senha própria. Quem usar o mesmo usuário do computador pode vê-los.
- Em **Guardar por**, escolha **Não guardar**, 7, **15 (padrão)**, 30 ou 90 dias. O prazo conta da última vez em que o caso foi guardado, e os vencidos são apagados quando o gerador é aberto.
- **Computador compartilhado: escolha "Não guardar".** Isso apaga na hora os casos já guardados. Gere o Word antes de fechar, porque nada poderá ser retomado.
- **Para apagar tudo:** **Meus pareceres** > **Apagar todos**. O parecer aberto continua na tela e só volta a ser guardado se você mudar algo nele.
- Diminuir o prazo pode apagar casos na hora: o gerador diz quantos e pede confirmação.
- **Duas abas com o mesmo caso:** se ele foi alterado na outra, o desta aba é guardado como cópia. Nenhuma versão é apagada; confira qual vale.
- Guarde o Word na pasta institucional. **Meus pareceres** não é arquivo nem cópia de segurança: se faltar espaço, o gerador avisa que não conseguiu guardar. Gere o Word e apague casos antigos.

### 3.11 Registro de tempos
Ao gerar o Word, o gerador anota data, número do parecer, atividade, situação, minutos de uso e se a sugestão foi aceita. **Não anota o nome do servidor.** Nada é enviado: se a Coordenação pedir, use **Meus pareceres** > **Baixar registro de tempos (.csv)** e entregue o arquivo. **Zerar registro de tempos** apaga; mudar o prazo ou apagar casos não o apaga. De cada pausa longa, contam no máximo 2 minutos.

## 4. Versão 1: passo a passo (em teste até 31/12/2026)

Há duas abas:

- **Gerador de Parecer:** funciona sozinha e sem internet. Envie o PDF do SeCI (dados e respostas se preenchem sozinhos), escolha a atividade e gere o Word. A tela mostra só o essencial: **"Mais opções do parecer"** e **"Respostas do formulário SeCI"** ficam recolhidas (abra para conferir ou editar). Em **"Falta preencher"**, no alto, e nos **campos amarelos** da prévia, **clique para ir direto ao campo** que falta. O local de assinatura (cidade) é lembrado, e o campo do nº sugere o próximo número.
- **Análise Inteligente:** tem **dois modos**:
  - **Local (padrão, não instala nada):** a análise acontece no próprio navegador. Lê o PDF do SeCI, mostra os fatos, sugere a atividade, mostra precedentes da CGU parecidos e, se você quiser, prepara o prompt para o Copilot Chat. Consulta a biblioteca de pareceres da COGER **se você conectar a pasta sincronizada do SharePoint** (item 4.1).
  - **Motor AICI (avançado):** usa um programa em Python, que precisa estar instalado e ligado, e **consulta a biblioteca de pareceres, precedentes e normativos da COGER**.

### 4.1 Conectar a biblioteca da COGER (uma vez)
1. No SharePoint, abra a biblioteca de pareceres e clique em **Sincronizar** (o OneDrive cria a pasta no seu computador, com `01_Pareceres_Emitidos`, `02_Precedentes`, `03_Normativos`...).
2. No gerador, aba **Análise Inteligente**, cartão **Biblioteca da COGER (opcional)**: clique em **Escolher arquivos** e selecione a **pasta que contém** essas subpastas. O navegador pergunta se pode "carregar" os arquivos: confirme (nada sai do computador).
3. Aguarde a indexação (a primeira vez pode levar vários minutos; há botão **Cancelar**). Terminando, aparece "Biblioteca conectada: N pareceres, N precedentes, N normativos".
4. O índice fica guardado **neste navegador**. Nas próximas vezes a biblioteca já aparece conectada; para pegar arquivos novos, selecione a pasta de novo (só o que mudou é relido). **Esquecer biblioteca** apaga o índice do navegador.
5. **Precedentes da CGU:** a pasta `02_Precedentes/CGU_SeCI` traz **2.576 casos do SeCI/CGU** (todos os órgãos, 2014 a 2026), um por trecho. Eles entram na busca como "Precedente CGU/SeCI nº ..." (com o órgão e o resultado) e podem ir ao prompt do Copilot. Os casos da RFB também já vêm embutidos no gerador (123 casos). Pareceres da COGER têm peso maior que os da CGU, e os da RFB, maior que os de outros órgãos.
6. Ficam de fora: `_Duplicados_Revisar`, a pasta `04_Modelos_Institucionais` e `05_Projeto_AICI`. PDFs digitalizados (sem texto) são contados como "sem texto" e não são pesquisados.

### 4.2 Modo local (padrão) - o que a maioria dos usuários vai usar
1. Abra o `gerador-parecer-conflito.html` e entre na aba **Análise Inteligente** (o modo **Local** já vem marcado).
2. Em **Consulta (PDF)**, escolha o PDF do SeCI e clique em **Analisar consulta**. Tudo é lido no seu navegador; nada é enviado.
3. À direita aparecem: pontos de atenção, **fatos extraídos**, a **atividade** sugerida (você pode trocá-la, e a situação do modelo), e **precedentes da CGU** parecidos (marque os que quiser citar).
4. **Sem Copilot:** clique em **Ir ao gerador de parecer**, revise, complete os campos pendentes e gere o Word, como sempre.
5. **Com o Copilot Chat (opcional):**
   1. Em **Copilot Chat da RFB**, confira o limite de caracteres da caixa do chat (padrão 7.500; confirme com a TI) e escolha prompt completo ou prompt curto + arquivo.
   2. Clique em **1. Gerar prompt** e depois em **Copiar prompt** (no modo arquivo, baixe também o `contexto_AICI.md`).
   3. Abra o **Copilot Chat com a sua conta corporativa da RFB**, cole o prompt (e anexe o arquivo, se for o caso) e envie.
   4. Copie a resposta inteira (JSON), cole em **2. Cole aqui a resposta** e clique em **Aplicar resposta ao parecer**.
   5. O gerador confere as fontes (descarta o que não tem fonte), coloca a fundamentação no parecer e avisa na conferência. Clique em **Ir ao gerador**, **leia e revise** tudo e gere o Word.
   6. Se não gostar, **Remover fundamentação do Copilot** volta ao texto do modelo.

No modo local, o prompt leva o caso (sem CPF, matrícula, telefone, e-mail e nome), as regras da COGER, trechos da Lei nº 12.813/2013 e da Portaria Interministerial nº 333/2013, precedentes da CGU parecidos e o modelo da atividade. Se a **biblioteca da COGER estiver conectada**, leva também os pareceres, precedentes e normativos mais parecidos, com os nomes de servidores mascarados no cabeçalho (nomes no corpo do texto podem permanecer). **Não há bloqueio técnico de revisão no modo local**: a revisão é sua, no gerador.

### 4.3 Duas etapas com o Copilot (recomendado para casos difíceis)
- **Etapa 1 - entender o caso (opcional):** em **Copilot, etapa 1**, clique em **Gerar prompt da etapa 1**, copie, cole no Copilot Chat (conta corporativa) e traga a resposta (JSON) para o campo indicado; clique em **Aplicar entendimento**. O Copilot indica a atividade, termos de busca (sinônimos e vocabulário dos pareceres), incisos do art. 5º, fatos e pontos de atenção. À direita aparece o card **Entendimento do Copilot**: **você confirma** (botões "Usar esta atividade", "＋ atividade", "Marcar incisos") e pode **editar os termos de busca**; a lista de pareceres e precedentes é refeita com eles.
- **Etapa 2 - fundamentação:** o prompt da etapa 2 já leva o entendimento da etapa 1 e os pareceres/precedentes melhor escolhidos. Siga o item 5 de 4.2.
- Pule a etapa 1 quando o caso for simples ou quando a busca já trouxer bons resultados. Se a resposta da etapa 1 vier errada, use **Descartar entendimento**.
- A atividade fora da lista, incisos inexistentes e termos exagerados são descartados automaticamente. A decisão continua sua.

### 4.4 Pedido com várias atividades: conclusão por atividade
Quando a pergunta 2 do SeCI lista atividades (a, b, c...), o gerador mostra, no passo 2, **"Conclusão por atividade do pedido"**. Cada atividade ganha a sua conclusão no parecer: *sem conflito*, *sem conflito com ressalvas*, *risco relevante*, *impedimento de outra ordem* (com o fundamento) ou *não analisada neste parecer*. As sugestões vêm do modelo (no caso do modelo de conteúdo digital, por exemplo, o afiliado em plataforma digital vem como impedimento por exercício do comércio, e o canal e os cursos como autorizáveis com ressalvas). **Confira cada uma.** O Termo de Compromisso e o parágrafo de autorização passam a citar só as atividades autorizadas. Se preferir uma conclusão única, desmarque "Tratar cada atividade na conclusão".

### 4.5 PDF sem texto (OCR automático)
Alguns PDFs, como a **impressão da solicitação** emitida pelo SeCI/SERPRO, não têm texto selecionável (o texto é desenho). O gerador percebe isso e faz **OCR** sozinho, em português, no seu navegador e sem internet: aparece "OCR: lendo a página 1 de 2…" (cerca de 10 a 40 segundos por página; a primeira leitura da sessão demora um pouco mais). Os dados e as respostas são preenchidos e a tela avisa: **"o texto foi lido por OCR e pode ter erros; confira nome, matrícula, protocolo e as respostas"**. Confira sempre.

### 4.6 Escolher a atividade e a situação (e o que fazer se nada serve)
- **Temas sugeridos:** o gerador separa o que o servidor vai **fazer** do **assunto** do que ele trata e compara com os modelos, com as situações de cada modelo e com precedentes parecidos (da CGU e, se a biblioteca estiver conectada, da COGER). O número no chip mostra quantos precedentes sustentam a sugestão.
- **Situação:** as marcadas **"parecida com o caso"** têm o texto mais próximo do pedido. Leia as descrições antes de aceitar.
- **Nenhuma serve?** Escolha **"Nenhuma destas situações - redigir com base no caso concreto"**: o parecer sai com a estrutura padrão e você escreve os fundamentos (um parágrafo por linha), usa os precedentes ou aplica a resposta do Copilot.
- **Ementa:** abra **"Ementa do parecer (editar)"** para ajustar o texto; **"Restaurar"** volta ao modelo.

## 5. Motor AICI (avançado, nas duas versões)

Só para quem tem o motor em Python instalado. Os nomes de botões abaixo são os mesmos nas duas versões; muda o caminho:

| | Versão 1 | Versão 2 |
|---|---|---|
| Como abrir | Aba **Análise Inteligente**, modo **Motor AICI (avançado)** | **Configurações** > **Abrir o Motor AICI (avançado)** |
| Como voltar ao gerador | Aba **Gerador de Parecer** | **← Voltar ao gerador** |

Onde se lê "aba 1" ou "gerador" a seguir, na versão 2 é a tela principal.

### 5.1 Ligar o motor
O motor é ligado pela TI (ou por você, na estação de piloto, com `python main.py`). Na tela do motor (tabela acima), confira o **endereço do motor** (padrão `http://127.0.0.1:8765`) e o **token**, se a TI o exigir. Clique em **Testar conexão**: deve aparecer "Conectado", o tipo de IA e o estado do índice.

### 5.2 Etapa 1 - Análise
1. Em "Consulta (PDF)", escolha o PDF emitido pelo SeCI e clique em **Enviar Consulta (PDF)**.
2. Aguarde. A tela mostra, à direita:
   - **Avisos** (leia primeiro);
   - **Fatos extraídos** (servidor, cargo, matrícula, protocolo, demanda, atividade, entidade, remuneração, vínculo, atribuições);
   - **Compromissos e ressalvas sugeridos**;
   - **Pareceres, precedentes e normativos semelhantes**, cada um com o arquivo de origem e o **motivo** da semelhança;
   - **Minuta**, com a **origem** de cada parágrafo.
3. Se o PDF for digitalizado e o OCR não estiver instalado, aparece o aviso "PDF sem texto legível": use o gerador (aba 1) e digite os dados. (No **modo local do gerador**, o OCR já vem embutido: veja o item 4.5; na versão 2, o item 3.2.)

### 5.3 Etapa 2 - Validação humana
1. Em **Atividade (enquadramento)**, confira a sugestão e a confiança (alta, média ou baixa). Se estiver errada, escolha outra na lista: a minuta é refeita.
2. Em **Conclusão do caso concreto**, escolha o resultado: *sem conflito*, *sem conflito com ressalvas (autorização condicionada a Termo de Compromisso)*, *risco relevante de conflito (não autorizar)* ou *impedimento de outra ordem*. Se a conclusão difere da do modelo, **revise os fundamentos**.
3. (Opcional) **Copilot Chat** - ver item 5.5.
4. Clique em **Revisar minuta** para ver os pontos de atenção (campos pendentes, parágrafos sem origem, conclusão incoerente).
5. Marque **"Revisei os fatos extraídos, o enquadramento, as fontes e os compromissos..."**. Sem essa marca, os botões de geração ficam bloqueados.

### 5.4 Etapa 3 - Geração
- **Aplicar no gerador:** preenche a aba 1 com os dados, as respostas, a atividade e a conclusão. Você ajusta e gera o Word no gerador, como sempre.
- **Minuta do motor (.docx):** baixa o parecer pronto no padrão institucional. Informe antes o **nº do parecer** (aba 1); o ano vem da data da aba 1 e a data escrita no documento é a do dia da geração.
- **Termo de Compromisso:** aparece quando a conclusão é *com ressalvas*.
- Campos que o sistema não soube preencher aparecem **entre colchetes e em amarelo** no Word (por exemplo, `[UNIDADE]`, `[PROCESSO]`, `[NOME DO SIGNATÁRIO]`): complete-os antes de assinar.

### 5.5 Usando o Copilot Chat (modo assistido)
O Copilot Chat não se liga diretamente ao AICI; você leva o texto e traz a resposta.

1. Em **Copilot Chat da RFB**, escolha:
   - **Prompt completo**: cabe na caixa do chat (o limite é configurado pela TI); ou
   - **Prompt curto + arquivo de contexto**: leva todo o acervo recuperado como anexo.
2. Clique em **1. Gerar prompt**. O AICI mostra o prompt, quantos caracteres ocupa e se algum trecho ficou de fora.
3. Clique em **Copiar prompt**. No modo arquivo, clique também em **Baixar contexto_AICI.md**.
4. Clique em **Abrir Copilot Chat**, entre com a **conta corporativa**, cole o prompt (e anexe o arquivo, no modo arquivo) e envie.
5. O Copilot responde em **JSON**. Copie a resposta **inteira** (do primeiro `{` ao último `}`).
6. Volte ao AICI, cole em **2. Cole aqui a resposta** e clique em **Aplicar resposta à minuta**.
7. O AICI confere as fontes: parágrafo que cita fonte inexistente é descartado e a minuta avisa. A minuta passa a mostrar a fundamentação do Copilot, com as origens.
8. Se mudar a atividade ou a conclusão depois, o AICI avisa que a resposta do Copilot será descartada.

**Mensagens comuns**
| Mensagem | O que fazer |
|---|---|
| "A resposta não contém o JSON pedido" | Peça ao Copilot: "Responda apenas com o JSON do formato indicado, sem texto antes ou depois." |
| "O JSON da resposta está incompleto ou inválido" | Copie a resposta inteira; se o Copilot cortou, peça para continuar ou repetir |
| "Um parágrafo da IA foi descartado por não citar fonte válida" | Normal: o AICI não aceita fundamento sem origem. Revise a minuta |
| "O contexto não coube em ... caracteres" | Use o modo "prompt curto + arquivo" |
| "Lacuna apontada pela IA" | O acervo não tem base para esse ponto: decida você ou pesquise manualmente |

## 6. Indicadores
Ao fim de cada parecer gerado pelo motor, o AICI registra atividade, resultado, precedente mais próximo e data (sem dados pessoais). A seção **Indicadores gerenciais** mostra os totais. O gerador da versão 2 tem um registro próprio, de tempos, guardado no seu navegador (item 3.11).

## 7. Perguntas frequentes

**O AICI substitui o parecerista?** Não. A decisão e o ato são seus.
**Posso usar o Word do motor sem editar?** Deve revisar sempre; ele traz campos pendentes em amarelo.
**O Copilot pode ver os dados do servidor?** O AICI mascara CPF, matrícula, telefone, e-mail e nome antes de montar o prompt; mesmo assim, o texto livre da consulta pode conter dados: siga as orientações da Cotec.
**E se eu não tiver o motor?** Use o gerador, que funciona offline: na versão 1, as duas abas (modo Local); na versão 2, a tela única.
**Posso ter as duas versões no mesmo computador?** Sim. No navegador usado nos testes, abrindo os dois arquivos direto da pasta, elas aproveitaram as mesmas configurações da unidade, assinaturas, cidade e biblioteca conectada. Os casos guardados e os favoritos existem só na versão 2.
**Se eu trocar de computador ou de navegador, meus casos vão junto?** Não. Eles ficam só no navegador em que foram feitos. Limpar os dados de navegação também os apaga. O documento que vale é o Word que você salvou.
**A versão 2 avisa "Não foi possível guardar". O que faço?** O navegador bloqueou o armazenamento ou está sem espaço. O gerador continua funcionando: gere o Word antes de fechar.
**Quem corrige um parecer antigo da base?** A Coordenação: o AICI só lê a biblioteca.

## 8. Suporte
Ponto focal da TI: [a definir]. Ocorrências de IA: canal oficial da Cotec [a divulgar]. Dúvidas sobre o conteúdo (modelos, regras): Coordenação do GNP.
