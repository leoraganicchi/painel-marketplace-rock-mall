# Handoff · Painel Rock Mall · 28/11/2026

Para retomar: abra este arquivo e diga "continua o handoff do painel". O próximo passo é **refinar o painel** (itens 1 a 5). O orquestrador e os estudos E02–E08 só começam depois.

## Onde estamos

- Painel publicado: https://claude.ai/artifact/JnaFSs8ZRc37mw3p2U7sSD (versão 2, privado: o Matheus só abre depois que o Leonardo compartilhar pelo menu Share como Contributor).
- Código: `painel/rock-mall.html` (página única; dados no banco do artifact, um documento por item).
- Carga inicial: `dados/*.json` (só a semente; a verdade é o banco). Servidor local `painel/server.mjs` (porta 4320) é alternativa offline e não tem as funções novas.
- Já existe: Visão geral, **Mudanças** (DE → PARA, quem, evidência; autor garantido pela regra `mudancas/{self}`), Problemas, Benchmarks, Auditoria, Soluções, Roadmap com arrastar e soltar e linha do tempo por fase, Decisões, Estudos.
- Teste de fluxo em DOM simulado: `scratchpad/smoke.cjs` (temporário; recriar em `testes/` quando o painel estabilizar).
- Id do Leonardo no banco: `u_FWq3ozyTgU9nJY1s0NcFaQ` (agentes do Leonardo gravam o registro nesse caminho).

## O que o Leonardo pediu (28/11, nesta ordem)

### 1. Toda solução responde a um problema, e o problema mostra se já tem solução
- Na solução: deixar explícito a qual problema de negócio ela responde (hoje é a lista `capacidades.problemas`, pouco visível).
- No problema: marcar "tem solução proposta" e permitir **filtrar os que não têm**.
- Dado medido hoje: os 16 problemas têm ao menos uma solução; **18 das 60 soluções não respondem a nenhum problema**: base-tecnica, ponte-atlas, onboarding-termos, portal-seller, carrinho, checkout, pagamento, dois-meios, private-label, conciliacao, pedidos-linha-do-tempo, regua-transacional, cupom-boas-vindas, indicacao, apps-proprios, offer-center, rock-ads, mercado-1p.
- Proposta: solução sem problema não entra (o formulário exige ao menos um). Para as 18, ou criar os problemas que faltam (ex.: "o piloto precisa vender ponta a ponta", "não temos receita além da comissão") ou marcá-las como **habilitador** ligado ao problema que destravam. **Decidir com o Leonardo.**

### 2. Funil com aprovação dos dois: problema → solução → refino
- Problemas entram de dois jeitos: **cadastro manual** na aba Problemas, ou **automático pela IA** quando um estudo encontra um problema (origem "agente", com evidência e estudo de origem).
- Estados propostos do problema: `proposto` → `aprovado` (precisa do OK do Leonardo **e** do Matheus) → `em soluções`; ou `descartado` (com motivo).
- Só problema aprovado evolui para a área de Soluções. Lá a solução é refinada: `rascunho` → `refinada` → (aprovação dupla?) → pode ir para o roadmap.
- Aprovação autêntica: cada voto gravado no caminho da própria pessoa (`aprovacoes/{self}/itens/<problemaId>` = {voto, comentário, em}), mesmo padrão do registro de mudanças. Todo voto também vira linha em Mudanças.
- Perguntas a decidir: os 16 problemas e as 60 soluções atuais entram como `proposto`/`rascunho` (os dois revisam) ou como já aprovados? A solução também precisa de aprovação dupla antes de ir ao roadmap? A aprovação é sempre "os dois" ou "qualquer 2 pessoas" (se o time crescer)?

### 3. Roadmap em Gantt real, começando em jan/2027
- Hoje: uma barra por fase (mín/máx). Pedido: Gantt de verdade, por capacidade, a partir de 11/01/2027 (`config.inicio`).
- Proposta: agendar cada capacidade respeitando a fase, as dependências (`depende`) e a capacidade do time (1,75 dev efetivo, com 30% de sustentação). Eixo em meses e sprints, uma linha por capacidade agrupada por fase, marco do MVP, e as dependências quebradas em destaque.
- A decidir: duração da sprint (2 semanas?); considerar feriados e recesso (Carnaval 08–09/02/2027, fim de ano); mostrar o cenário mínimo e o máximo, ou só o provável.

- **Pedido do Leonardo (28/11):** o Roadmap precisa mostrar quanto tempo leva **cada solução**, e não só o MVP. Uma linha por solução no Gantt, agrupada por fase e mostrando o problema que ela resolve.

### 4. Orquestradores e agentes do Leonardo e do Matheus visíveis no painel
- Cada um conecta o próprio orquestrador (Claude Code com acesso ao artifact pelo ArtifactData) e o painel mostra quem está trabalhando agora.
- Proposta:
  - Painel "Agentes agora": cada sessão grava `agentes/{self}/sessoes/<id>` = {dono, orquestrador, agente, modelo, estudo, tarefa, status, ultimaBatida}. Aparece como ativa se a batida tem menos de 2 min.
  - Para os dois orquestradores não pegarem o mesmo estudo: reserva no estudo (o banco tem lease curto por documento; ver `db.d.ts`) + campo `reservadoPor`.
  - Tudo que o agente muda vai para Mudanças como "Matheus · via agente sonnet · E05".
- A verificar: se o Claude Code do Matheus enxerga o artifact pelo ArtifactData depois de compartilhado como Contributor (testar no primeiro dia).
- Lembrete do guia do orquestrador: até 2 agentes por orquestrador, modelo por risco (haiku, sonnet, opus), handoff com ~30% de contexto.

### 5. Aplicar a skill Impeccable para o painel ficar intuitivo
- Fonte: https://github.com/pbakaus/impeccable. **Instalada pelo Leonardo em 28/11** (`npx impeccable install`, v4.11.1, escopo do projeto): skill em `.claude/skills/impeccable`, agentes revisores em `.claude/agents`, e hooks em `.claude/settings.local.json` que checam a UI a cada Edit/Write e fazem uma passada completa ao fim de cada turno. Também instalou para Gemini e Antigravity (`.gemini/`, `.agent/`, `.agents/`).
- Primeiro passo na retomada: o Leonardo roda `/impeccable init` no chat (configura o contexto de design; informar o design system rock-encantech e que o público são PM e operação da Rock). Depois, diagnóstico do painel com a skill e aplicação.
- Pontos já vistos que ela deve atacar: muitas abas no mesmo nível; o caminho problema → solução → roadmap não aparece na navegação; o diálogo de evidência a cada arraste pode cansar; a Visão geral deve dizer "o que eu faço agora" (aprovações pendentes, problemas sem solução, estudos rodando).

### 6. Press release Working Backwards (Amazon) por fase do roadmap
- Pedido: na área de roadmap, conforme as fases forem definidas, ter um **press release no formato Working Backwards da Amazon** do Rock Mall para cada fase (MVP, Fase 2, Fase 3...).
- Duas versões por fase:
  - **Executivos da Rock**: aposta, resultado esperado, métricas, riscos e investimento (time e prazo do roadmap).
  - **Varejistas, bancos e empresas de serviço** (os donos dos superapps, isto é, os canais): o que o Shop entrega para eles e para os clientes deles, sem jargão interno.
- Proposta: o press release nasce do que está na fase (capacidades, os problemas que elas resolvem, o prazo do Gantt) e tem FAQ interna e externa. Quando a fase muda (um card entra ou sai), o painel avisa que o press release está desatualizado. Versões e mudanças entram no registro de Mudanças. A aprovação pode seguir o mesmo esquema dos dois (Leonardo e Matheus).
- Apoio: a skill `anthropic-skills:press-release` (formato Amazon) para gerar o rascunho.
- A confirmar: são duas versões (executivos; varejistas, bancos e serviços juntos) ou três (varejistas e bancos separados de serviços)? E se é um press release por fase ou um do Rock Mall inteiro, que evolui a cada fase.

## Pedido novo (28/11, tarde): cadastro de problema com checagem de semelhantes
- Na aba Problemas, o Leonardo e o Matheus cadastram um problema novo. Antes de gravar, a página verifica se já existe um problema parecido.
- Como: capability `sample` do artifact (a página pergunta ao Claude, com o texto novo e a lista de problemas existentes; volta JSON com os semelhantes, o grau de semelhança e o motivo). Sem `sample` (consentimento negado ou indisponível), a página cai numa comparação local por palavras.
- Se houver semelhante, quem está cadastrando decide: **é o mesmo** ou **é outro** (e aí precisa escrever o que diferencia). Propostas de regra para decidir com o Leonardo na retomada.
- **Decidido (D16–D19):** mesmo problema → a evidência soma no existente; outro problema → campo obrigatório "o que diferencia" + ligação `diferenteDe`; quem cadastra decide e o outro confirma na votação; agente nunca decide, grava `proposto` com os semelhantes.
- Publicar exige declarar as capabilities de novo, completas: db (as 2 regras atuais), downloads, user (profile) e sample.

## Escolhas da sessão de 28/11 (tarde)
- D08–D15 gravadas no banco: todas as recomendações dos itens 1, 2 e 3 aprovadas.
- Depois do critique, o Leonardo escolheu: funil e item 1 primeiro; marca **discreta e precisa** (logo oficial, amarelo só para "sua vez" e ações primárias); no arraste, **mover na hora com desfazer**, e o diálogo só abre quando o movimento diverge da recomendação.
- Próximos comandos: `/impeccable shape` para a aprovação dupla (item 2) e a Fila de hoje na Visão geral; `layout` + `adapt` no Roadmap junto com o Gantt (item 3); `harden` no arraste; `polish` no fim (marca, stragglers, celular).
- Prévia local: o banco é baixado com ArtifactData para `scratchpad/db` e a página roda com um banco falso (ver `build-preview.cjs` na sessão; recriar em `testes/` quando estabilizar).

## Ordem sugerida para a retomada
- [x] Instalar a Impeccable (feito pelo Leonardo em 28/11)
- [x] `/impeccable init` feito em 28/11 (PRODUCT.md criado)
- [x] Critique da Impeccable em 28/11: 24/40. Relatório em `.impeccable/critique/2026-11-28T20-40-13Z__painel-rock-mall-html.md`
- [x] Decidir os itens 1, 2 e 3: tudo aprovado em 28/11 como recomendado (D08–D15 no banco)
- [x] Item 1 (versão 3 do artifact, 28/11): sidebar como funil (1 Problemas → 2 Soluções → 3 Roadmap; Insumos à parte), filtro "Sem solução", contagem de soluções e habilitadores no card do problema, "Resolve/Habilita" no card do Roadmap, formulário exige problema e tem o campo habilitador. No banco: 2 problemas novos (`vender-ponta-a-ponta`, `receita-alem-comissao`, status proposto) e as 18 soluções ligadas; habilitadores: base-tecnica, ponte-atlas, onboarding-termos, portal-seller e apps-proprios. A conferir com o Leonardo: private-label ficou em "receita além da comissão".
- [x] Audit 12/20 (`.impeccable/audit/`) + layout (versão 4, 28/11): Visão abre por "Esperando decisão"; Mudanças em lotes; Roadmap com premissas recolhidas, coluna-fonte fixa, aviso de fases à direita e seletor "Mover para" no card (toque e teclado); Soluções com índice; Problemas em "Para revisar" e "Validados"; gaveta e diálogo acessíveis; escala de espaço `--s1..--s8`; menu fixo no celular. Fica para o `polish`: palavras sozinhas no fim da linha e a Inter local. O `adapt` ainda deve rever as tabelas no celular.
- [x] Item 2 (versões 5 e 6, 28/11, D16–D23):
  - Tela **Para eu votar**: um item por vez, explicando o que está sendo decidido, a evidência, o peso e o efeito de cada voto. Os votos são Aprovar, Pedir ajuste e Descartar.
  - Votos gravados em `aprovacoes/{self}/itens/<tipo>--<id>`, com regra `write: self`: nem o dono grava o voto de outra pessoa. O estado é calculado dos votos e da marca do texto; se o texto mudar, o voto deixa de valer.
  - `config/papeis`: negócio = Leonardo. **Técnica está sem titular**: quando o Matheus abrir o painel, use "Definir papéis" na tela de voto.
  - Cards e gaveta mostram a aprovação e o botão "Votar com o contexto". O Roadmap mostra "falta aprovação" e a Visão só diz "MVP fechado" quando tudo estiver aprovado (D21).
  - **+ Problema** procura parecidos (Claude via `sample`, ou comparação por palavras): "É o mesmo" soma a evidência; "É outro" exige a diferença e grava `diferenteDe`.
  - **O Produto (contexto)**, versão 7: documento de leitura gerado do banco, com sumário, funil desenhado, problemas, soluções, roadmap, decisões e o que está em aberto.
    - Telas: os 10 quadros do estudo (coleção `telas`) viram wireframes de celular, com a regra de negócio e o comportamento ao lado.
    - Fluxos: os 33 fluxos F01–F33 (coleção `fluxos`) viram fluxogramas gatilho → passos → resultado.
    - Botões "Copiar para IA" e "Baixar .md". O .md leva os fluxos em Mermaid (D23).
    - Backoffice: na versão 17 (ver abaixo).
  - Teste na prévia com Chrome headless (`scratchpad/cdp.mjs`): voto, cadastro com parecido, evidência somada e contexto funcionaram, sem erros. Não testado no ar: o pedido de permissão do `sample` e o voto real do Matheus.
  - Regra nova do Leonardo: tudo que humano valida precisa vir muito bem explicado (D22). Vale para os próximos itens.
- [x] Item 3 (versão 8, 28/11): cronograma por solução no Roadmap.
  - Cada linha é uma solução, com o problema que resolve. A barra cheia é a duração provável (média entre o esforço mínimo e o máximo) e a sombra vai até o máximo (D15).
  - Dentro de cada fase, as soluções andam em sequência, com o time inteiro: pré-requisito primeiro, depois o problema mais pesado.
  - Calendário só de dias úteis, sem Carnaval nem recesso de 21/12 a 03/01 (D14), com sprints de 2 semanas (D13). O `somaSemanas` também desconta feriados, então os prazos da Visão geral passaram a descontar.
  - Opções: cenário "Fases escolhidas" ou "Recomendação dos estudos" (esta é a padrão enquanto nada foi classificado) e zoom "Ver tudo" ou "Por sprint". Cada fase abre e fecha.
  - **A confirmar com o Leonardo:** (a) provável = média entre mínimo e máximo; (b) soluções em sequência, sem trabalho em paralelo; (c) feriados de 2028 e feriados nacionais fora da D14.
- [x] Só produto (versão 10, 28/11): Decisões, Mudanças e O Produto (contexto) guardam só o produto. As decisões sobre o painel (D01–D04, D07–D12, D15–D25) saíram do banco e estão em `painel/DECISOES-DO-PAINEL.md`. Daqui em diante, decisão de painel vai para esse arquivo e para o HANDOFF, nunca para o banco. Decisão de produto leva `escopo: "produto"`.
- [x] Reorganização (versão 9, 28/11, D24):
  - "Para eu votar" virou **Esperando vocês**, uma fila única: perguntas abertas primeiro, depois problemas, depois soluções.
  - **Decisões** (grupo Registro) é só o registro, com busca.
  - **Pendências externas** fica em Insumos; as que travam o MVP vêm primeiro.
  - O cronograma mostra "Travada por N pendências externas".
  - Pergunta aberta: basta um responder (regra que já valia). Ainda não decidido se ela também deve exigir os dois votos.
- [x] Item 4, opção B (versão 11, 28/11): o painel pede e o Claude Code executa.
  - **Pedidos:** `pedidos/{self}/itens/<id>`, com status na-fila → rodando → feito/erro/cancelado (e "cancelar" quando a pessoa clica em Parar).
  - **Presença:** `orquestradores/{self}` = {visto, pedido, agentes[]}. As duas coleções têm regra `write: self`, então dá para saber de quem é cada orquestrador.
  - **Dock** no canto inferior direito, recolhível: um orquestrador por pessoa (Leo e Matheus ao mesmo tempo), os agentes de cada um, a fila, os botões Cancelar e Parar, o comando para ligar e "Testar conexão". Personagens em pixel art laranja, animados enquanto trabalham, respeitando quem desliga animações.
  - **Botões:** "Rodar" em Estudos e "Pesquisar referência" em Benchmarks. O painel não deixa o mesmo alvo rodar duas vezes.
  - **Comando:** `.claude/commands/orquestrador-painel.md`. Para ligar: `/loop /orquestrador-painel <id>` (o id aparece no dock). O Matheus precisa desta pasta do projeto, com o comando, na máquina dele.
  - Provado em 28/11 no banco real: pedido de teste na fila → sinal de vida → pedido pego → 1 agente haiku respondeu → pedido marcado como feito. Ainda não provado: um estudo real do começo ao fim com 2 agentes, e o `/loop` rodando sozinho por vários ciclos.
- [x] E04 Medusa v2 rodado pelo orquestrador (28/11): 10 notas, 5 boas práticas, relatório em `estudos/E04-medusa.md`. Os 3 problemas que o agente abriu foram retirados. Regra do Leonardo: REA e benchmark servem para aprender e tirar boas práticas, não para avaliar se vamos adotar a plataforma. A regra está escrita no comando do orquestrador.
- [x] Visão geral em números grandes (versão 12): o voto pendente em destaque, mais MVP, problemas e soluções aprovados, estudos, decisões, fases, pendências e mudanças, cada um com a variação em 7 dias. Dois gráficos diários: mudanças por pessoa (barras empilhadas) e andamento acumulado (problemas, soluções, estudos e decisões). Cada gráfico tem tooltip e uma versão em tabela. A paleta é a de referência validada da skill dataviz.
- [x] Estudos (versão 14):
  - Cartões agrupados por status, com selo visual: estudando agora, pronto para estudar, ideia, bloqueado e feito. Os dropdowns saíram.
  - O botão agora se chama "Estudar".
  - Estudo feito abre num leitor em texto, montado a partir de `estudos/<id>.relatorio` (Markdown), e dá para baixar o .md.
  - O orquestrador agora grava `relatorio` em todo estudo, responde todos os temas da rubrica para cada referência que tocar e cria tema novo em `config/catalogo.temas` quando acha um assunto que a rubrica não cobre.
- [x] Versão 15, de 28/11:
  - **Decisão só com os dois (D26).** Pergunta aberta: cada resposta é um voto, e vira decisão quando Leonardo e Matheus escolhem a mesma opção. D05, D06 e D-P01, tomadas só pelo Leonardo, voltaram a ser perguntas (P04, P05 e P01), com a resposta dele guardada como voto.
  - **Gantt fora do registro.** D13 e D14 saíram do registro de produto e foram para `painel/DECISOES-DO-PAINEL.md`.
  - **Mudanças sem rótulo de painel.** As linhas não dizem mais "refino do painel".
  - **Fila em funil (D27).** Solução só entra na fila depois que o problema dela é aprovado, o que levou a fila de 81 para 21 itens. Dá para abrir a fila inteira.
  - **Prompt do estudo (D28).** "Estudar" abre o briefing completo (pedido, regras, decisões, rubrica, contexto), a pessoa acrescenta o que quiser, e o `prompt` fica gravado no pedido.
  - **Boas práticas.** Aparecem como "proposta, a aprovar". Ainda não há votação delas: fica para depois.
- [x] Versão 16, de 28/11:
  - **Herdadas (D29).** As 104 decisões do estudo de 24/11 estão em Decisões, a confirmar pelos dois. A lista está no relatório `estudos/E02-catalogo-de-decisoes.md`. O pedido do E02 foi parado pelo Leonardo, porque não era para virar estudo, e o E02 continua "pronto".
  - **Tags (D30).** Oito tags, guardadas em `config/tags`, com filtro e edição em cada tela.
  - **Soluções (D31).** A tela agrupa as soluções pelo problema aprovado, tem "Propor solução" e troca "capacidade" por "solução".
- [x] Versão 17, de 29/11. Publicada em 29/11 (versão 17 do artifact, id 1795969055-4a5e).
  - **Esperando vocês sem fila.** Pedido do Leonardo: todos os itens aparecem de uma vez, agrupados em perguntas, problemas, soluções e boas práticas, com filtro por tipo.
    - Cada card tem os botões de voto e um "Ver contexto e evidência" que abre a explicação completa.
    - "O que você decide" aparece uma vez no topo de cada grupo; nas soluções continua no card, porque cita o problema.
    - Embaixo, a lista do que você já votou e ainda espera o outro.
  - **Boas práticas votáveis.** Tipo `bp`, com voto em `aprovacoes/{self}/itens/bp--<id>`. A marca é o texto mais o "no Rock Mall". Em Benchmarks, a coluna Aprovação mostra o estado e o botão Votar. O campo `status` da boa prática deixou de valer.
  - **Backoffice em O Produto.** Seção nova depois de Telas, com wireframes de computador (menu lateral, tabelas, KPIs) e regra de negócio, comportamento e risco ao lado. Os 10 docs estão em `telas/o-*` com `tipo: "backoffice"`; a vitrine continua nos `b-*`. O .md tem a seção "## Backoffice". Cada tela tem uma linha em Mudanças (campo "tela criada").
  - **Para publicar de novo:** ler a versão no ar inteira (a ferramenta exige) e publicar com o mesmo `url`, sem passar capabilities.
- [x] Migração para outra conta (29/11). O painel vai ser recriado do zero na outra conta, e este deixa de ser usado.
  - `migracao/banco/`: cópia completa do banco em 29/11, depois da versão 17 (351 documentos, sem `orquestradores`).
  - `migracao/montar-lotes.mjs <id novo> <link novo>`: troca o id e o link antigos e gera 8 lotes para ArtifactData batch. Testado numa cópia do projeto: 4/4 testes e a prévia com histórico e votos no id novo.
  - `migracao/capabilities.json`: as mesmas 8 regras do banco, mais `sample`, `downloads` e `user`.
  - `CLAUDE.md`: para que serve o painel, o passo a passo de instalação e as regras do projeto (vindas da memória local). No outro computador: "Leia o CLAUDE.md e instale o painel".
- [x] Problemas vindos de agentes (D19): regra escrita no comando do orquestrador, seção "Problema novo aberto por agente".
- [x] Testes em `testes/`: `previa.mjs` (prévia com banco falso a partir de uma cópia baixada com ArtifactData; `__comoUsuario("u_mat")` troca para o Matheus), `navegador.mjs` (Chrome sem janela) e `votos.test.mjs`. Rodar: `PAINEL_BANCO=<pasta> node --test testes/*.test.mjs`.
- [x] Telas do backoffice (`produto/backoffice.html`) em O Produto (contexto): publicadas na versão 17 e gravadas em `telas/o-*`
- [x] Gantt (item 3): feito na versão 8.
- [x] Agentes visíveis (item 4): feito na versão 11. Falta só a reserva de estudo (`reservadoPor`); por enquanto o painel impede o mesmo alvo duas vezes.
- [ ] Aplicar a Impeccable na navegação e nas telas (item 5)
- [ ] Press release Working Backwards por fase, nas duas versões (item 6). Em espera por decisão do Leonardo (29/11).
- [ ] Testar com o Matheus: compartilhar, aprovar um problema a dois, conectar um agente de cada lado
- [ ] Depois: orquestrador e estudos E02–E08

## Esforço das soluções (pergunta do Leonardo, 29/11)
- O mínimo e o máximo de cada solução são **estimativa do Claude** na carga inicial, em semanas-dev sem IA. Não houve pré-refinamento com o time, e o estudo de 24/11 não traz prazos.
- Conta: semanas = esforço ÷ 2 (fator de IA) × 1,2 (margem) ÷ 1,75 dev efetivo (2 devs + meio TL, menos 30% de sustentação). P02 ainda está aberta sobre o fator de IA.
- Revisar com o Matheus no refino. O campo é editável na gaveta da solução e cada mudança vai para Mudanças.

## Regras que continuam valendo
- Commit e push só quando o Leonardo pedir, numa branch; ele abre o PR. O Rock Pilot é só referência de método.
- O estudo de 24/11 é premissa a auditar, não verdade.
- Nada de dado real de cliente, CPF ou credencial no painel. O estudo cita falhas de segurança do LL: não copiar detalhes para o painel compartilhado.
- Não mexer no servidor do Plantão Finanças na porta 4310.
- Toda escrita de agente no banco: ler antes, gravar com `if_version` e registrar em Mudanças.

## Sessão de 30/11 (conta nova)
- Painel instalado nesta conta: https://claude.ai/artifact/JnaFSs8ZRc37mw3p2U7sSD. 351 documentos importados e conferidos (`migracao/INSTALADO.md`). Repo clonado em `claude-cowork/8-ferramentas/painel-rock-mall`.
- Compartilhado pelo Leonardo com o Matheus Gomes. **Falta:** pôr o Matheus como titular de Técnica (Esperando vocês → Definir papéis → buscar "Matheus Gomes"). O banco antigo não tinha titular de Técnica, então nada a remapear.
- O Matheus usa **o mesmo painel** (mesmo link, mesmo banco). O repo só leva o código e o comando `/orquestrador-painel`, que já aponta para o link novo. Ele **não** deve seguir a seção "instalar o painel" do CLAUDE.md: `migracao/INSTALADO.md` existe justamente para isso.
- [x] **Item 7 (D33), versão 2 do artifact novo:** histórias dentro da solução (gaveta da solução → Histórias → + História), com história (como, quero, para), critérios de aceite, "mexe em tela" e eventos do tagbook GA4. Coleção `historias` (`solucao`, `criterios[]`, `tocaTela`, `tagueamento[]`, `azureId: null`). Voto `his--<id>`, só depois da solução aprovada; critério e tagueamento entram na marca do voto. Aparecem em Esperando vocês e no .md de O Produto. Mapeamento e regras de criação em `azure/ESTRUTURA-AZURE.md`. Nada é criado no Azure. Teste `testes/historias.test.mjs`.
- [x] Tutorial do Matheus (`TUTORIAL-MATHEUS.md`) e seção "Já tenho o link do painel" no CLAUDE.md: o repo instala só o orquestrador e nunca publica outro painel.
- Testes no Windows: `CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" PAINEL_BANCO=migracao/lotes/docs node --test testes/painel.test.mjs testes/votos.test.mjs testes/historias.test.mjs` (5/5 em 30/11).
- Próximos: item 5 (Impeccable) e testar com o Matheus. Item 6 (press release) segue em espera.
