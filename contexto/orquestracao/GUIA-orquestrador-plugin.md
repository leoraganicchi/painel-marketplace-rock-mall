# Plugin de orquestração com handoff por contexto

Guia para transformar em plugin do Claude Code a estratégia usada no Plantão Finanças: um orquestrador com até 2 agentes abaixo dele, trocados por agentes novos da mesma especialidade quando o contexto chega perto de 30%, sem perder o trabalho.

Compilado em 31/10/2026 e atualizado em 01/11/2026. Nome provisório do plugin: `orquestra`. Troque à vontade.

## Como usar este documento

1. Crie uma pasta vazia para o plugin e abra o Claude Code nela.
2. Copie este arquivo para dentro da pasta.
3. Cole o prompt da seção 2.
4. Depois de pronto, instale o plugin no projeto de destino e rode `/orquestra:setup`.

O documento é autossuficiente: a seção 6 traz o código real dos scripts e da skill, copiado do projeto original.

## 1. O que está provado e o que não está

| Item | Situação |
|---|---|
| Barra de status guarda o percentual e o hook avisa aos 28% | Disparou de verdade na sessão principal |
| Aviso de uso de 5h em 90% | Disparou de verdade |
| Agente chamando agente | Testado: agente Haiku chamou outro, e o resultado voltou sozinho |
| Vigia enxergando os dois níveis | Testado: agente e neto aparecem na mesma pasta `subagents/` |
| Orquestrador com 2 agentes abaixo | Rodando pela primeira vez na data deste guia, ainda sem resultado final |
| Orquestrador sobrevivendo a filho pausado | Falhou na versão 2.1.316; a espera com `wait-reports.mjs` foi testada isoladamente, ainda sem prova no caso real |
| Ciclo pedir, encerrar e reabrir do início ao fim | **Nunca concluído em caso real** |
| Empacotamento como plugin | **Não testado.** As seções 4 e 5 são proposta baseada na documentação |

Por isso o prompt exige provar o ciclo completo antes de dar o trabalho por pronto.

## 2. O prompt

Cole daqui até o fim do bloco:

````text
Leia por inteiro o arquivo GUIA-orquestrador-plugin.md nesta pasta. Ele traz a
estratégia, o código original e as adaptações exigidas. Depois construa aqui um
plugin do Claude Code chamado "orquestra". Conversa e documentação em português;
código e nomes técnicos em inglês.

OBJETIVO
Hierarquia: usuário → sessão principal (canal do usuário) → orquestrador → no
máximo 2 agentes especialistas. Com trabalho pronto, o orquestrador mantém os 2
ocupados. Quando um agente chega perto de 30% de contexto, ele é substituído por
um agente novo do mesmo tipo e modelo, a partir de um arquivo de handoff, sem
perder trabalho.

COMO O CICLO FUNCIONA
Agentes não enxergam o próprio contexto e não decidem parar sozinhos. A medição
vem de fora:
- Sessão principal: a barra de status grava o percentual exato e um hook avisa.
- Agentes: o vigia lê o uso real de tokens nos transcripts.

Ao receber o aviso de um agente:
1. Pedir: mandar terminar o passo atual sem começar outro, deixar arquivos e
   testes coerentes e escrever docs/handoffs/agente-<id>.md com: feito e
   verificado, o que falta, arquivos tocados, comandos de verificação e próximo
   passo exato.
2. Encerrar: ao receber o relatório, conferir se o arquivo existe. Se o agente
   ignorar o pedido, usar TaskStop e registrar o que ficou incompleto. O trabalho
   no disco e no worktree é preservado.
3. Reabrir: disparar um agente novo do mesmo tipo e modelo, sem isolation, no
   mesmo worktree, apontando para o handoff. Quem assume confere o estado real
   antes de continuar. Nunca retomar o agente antigo com SendMessage, porque ele
   traz o contexto cheio junto.
4. Registrar: atualizar o estado da equipe com o novo id e anotar a troca na
   linha do tempo. A troca é um por um, sem exceder o limite de 2.

Quem conduz: a sessão principal recebe os avisos do vigia. Se o aviso for de um
agente abaixo do orquestrador, ela repassa por SendMessage e o orquestrador
conduz o ciclo. Se for do próprio orquestrador, a sessão principal conduz.

Na sessão principal vale a regra do ponto seguro da seção 6: aviso aos 28%,
handoff no próximo ponto seguro, limite duro de 40%, e recomendação ao usuário de
/clear seguido de /orquestra:pilot retomar <frente>.

PARADA POR USO DE 5H, A PARTIR DE 85%
O aviso em 90% chega tarde e depende de mensagem na sessão principal. O orquestrador
não enxerga esse aviso. Portanto:
- A partir de 85%, wait-reports.mjs imprime "PARADA POR USO". O orquestrador não abre
  mais agentes, nem para vaga livre ou substituto. Pede a cada filho que termine o
  passo atual e grave o handoff, espera os relatórios, grava o seu e encerra.
- Isso não espera o usuário: registrar tudo não destrói nada. Ele pode mandar continuar.
- A sessão principal, ao receber o relatório, faz o handoff e avisa o usuário com
  percentual, horário de renovação e o que ficou pendente.
- Sem orquestrador ligado, a sessão principal não começa trabalho novo e faz o mesmo.
- O uso é lido da barra de status, que depende da sessão principal ativa. A leitura
  pode atrasar: o gatilho em 85% também serve de margem para isso.

SÓ O ORQUESTRADOR ABRE AGENTES
A sessão principal abre apenas o orquestrador. Todo agente especialista nasce do
orquestrador, e ele fica ligado enquanto houver agente ativo. Não há exceção para
tarefa pequena, ajuste pontual ou trabalho de um agente só. Portanto:
- Se surgir trabalho de agente sem orquestrador ligado, a sessão principal abre um
  orquestrador novo, mesmo para uma única tarefa, e ele abre o agente.
- Com orquestrador ligado, a sessão principal põe a tarefa na fila `queue` e avisa
  por SendMessage.
- Agente aberto fora dessa regra é parado com TaskStop. Se já gravou trabalho,
  antes registre o estado; a tarefa volta à fila e o orquestrador a reabre.
- Comandos que a própria sessão principal roda, sem abrir agente, são permitidos.

AO ABRIR O ORQUESTRADOR
- Dispare sem o parâmetro `isolation`. Os filhos herdam o limite do worktree
  isolado, e git e escrita fora dele são recusados.
- No mesmo passo, registre-o em `agents`, com role `orchestrator-agent`, agentId,
  modelo, tarefa e startedAt. Sem esse registro, o painel mostra "Fora de turno"
  mesmo com ele rodando. Ao encerrá-lo, retire o registro.

TODA MENSAGEM AO USUÁRIO DIZ SE É A VEZ DELE
O usuário precisa saber de relance, sem ler tudo, se há algo a fazer. Portanto, a
sessão principal termina toda resposta no chat com uma destas duas linhas, em
citação e negrito:
- Sem ação do usuário: "> ✅ **Nada a fazer agora.**" Se a sessão precisar ficar
  aberta, acrescentar "Deixe a sessão aberta."
- Com ação do usuário: "> 👉 **Sua vez:** <a ação>"
A linha verde só vale se não houver nada pendente com o usuário.

O ORQUESTRADOR NÃO TERMINA O TURNO COM FILHO SEM RELATÓRIO
Se um filho pausa esperando trabalho próprio, o Claude Code deixa de contá-lo
como ativo. Quando o orquestrador termina o turno, até com um texto como
"aguardo", a ferramenta força a entrega dele e ele é encerrado com o filho ainda
rodando. O Monitor não impede isso. Portanto:
- O orquestrador espera em primeiro plano com wait-reports.mjs e repete enquanto
  a saída for "aguardando". Nunca usa run_in_background para esperar.
- Todo filho grava o relatório em um arquivo combinado no disparo.
- Filhos rodam verificações longas em primeiro plano, sem pausar.

VAGA LIVRE NÃO FICA PARADA
O orquestrador só enxerga o que recebeu ao nascer. Por isso:
- O trabalho pronto fica em uma fila `queue` no arquivo de estado, com id, status,
  agente, modelo, tarefa e arquivo de relatório. A sessão principal põe ali toda
  decisão aprovada que gere trabalho.
- Ao fim de cada agente, antes de voltar a esperar, o orquestrador lê a fila e as
  decisões e preenche a vaga.
- A cada espera, wait-reports.mjs imprime VAGA LIVRE com a tarefa a abrir, e o
  orquestrador trata isso como ordem.

REGRAS
- Handoff traz fatos verificados, sem segredos nem dados pessoais.
- Nenhum handoff faz commit nem push.
- Estado real manda: se o arquivo divergir do disco, avisar.
- Escrita em arquivos de estado sempre atômica (.tmp + rename).
- Medidor e barra de status nunca podem travar o trabalho: falham em silêncio.
- A barra de status do usuário continua sendo a dele.

ENTREGA, NESTA ORDEM
1. Confira a documentação atual em https://code.claude.com/docs/en/ (plugins,
   hooks, sub-agents, statusline). Se algo divergir deste guia, a documentação
   atual manda; me avise da divergência.
2. Monte o plugin conforme as seções 3, 4 e 5 do guia, aplicando TODAS as
   adaptações da seção 3.
3. Rode `claude plugin validate .` até passar sem erro.
4. Teste com `claude --plugin-dir .` em um projeto descartável, seguindo a seção 7,
   incluindo um ciclo REAL completo de pedir, encerrar e reabrir.
5. Me entregue: o que foi criado, resultado de cada teste com evidência e o que
   não pôde ser verificado. Se um teste não rodou, diga isso. Não declare pronto
   sem o ciclo completo provado.

Não edite as configurações do usuário sem pedir aprovação antes: só o comando
/orquestra:setup faz isso, e ele mostra a alteração e pede confirmação.
````

## 3. Adaptações obrigatórias ao virar plugin

O código da seção 6 funciona dentro de um projeto, mas quebra se for copiado sem mudanças:

| # | Problema no original | O que fazer |
|---|---|---|
| 1 | Plugin **não pode declarar `statusLine`**: o `settings` de plugin só aceita `agent` e `subagentStatusLine` | `/orquestra:setup` configura a barra nas settings do usuário, com aprovação |
| 2 | `${CLAUDE_PLUGIN_ROOT}` muda a cada atualização do plugin, e a barra não recebe essa variável | O setup copia a barra para `~/.claude/orquestra/statusline.mjs`, caminho estável, e a recopia quando houver versão nova |
| 3 | `state/` fica ao lado dos scripts, e não se deve gravar estado no plugin | Usar `~/.claude/orquestra/state/` em todos os scripts. Não depender de `CLAUDE_PLUGIN_DATA`: ele não chega à barra nem aos monitores |
| 4 | A barra chama `~/.claude/statusline.sh` fixo | O setup lê o `statusLine` atual, guarda em `~/.claude/orquestra/previous-statusline.json` e a barra executa esse comando. Sem barra anterior, use a da seção 6 |
| 5 | Scripts acham o projeto pela própria localização (`../..`) | Em hooks, usar `CLAUDE_PROJECT_DIR`. Em monitores, que não recebem essa variável, usar o estado do item 6 |
| 6 | `latestSession()` pega a sessão mais recente da pasta, e duas sessões no mesmo projeto se confundem | A barra recebe `transcript_path`: gravar no estado e derivar `<transcript sem .jsonl>/subagents/` |
| 7 | Com a sessão principal parada, a barra deixa de atualizar | Definir `refreshInterval: 5` na `statusLine`. O coordenador esperando agentes é o caso exato que a documentação cita. O `used_percentage` e os `rate_limits` só chegam pela barra |
| 8 | Dependência de `docs/board.json` e do painel | Trocar por `.orquestra/state.json` no projeto de destino, com `agents`, `handoff`, `timeline`. Painel fica de fora da primeira versão |
| 9 | Referências a `/pilot` | Componentes de plugin têm prefixo: `/orquestra:pilot`, `orquestra:orchestrator` |
| 10 | `LIMIT_TOKENS` é 280 mil e supõe janela de 1 milhão | Centralizar em `scripts/config.mjs`. A janela do subagente não é informada: mantenha o número em tokens e documente a suposição |
| 11 | `watch-agents.mjs` usa `tools/pilot/context.mjs` por caminho relativo | Manter os dois em `scripts/` |
| 12 | SKILL.md cita CLAUDE.md, épicos e painel do projeto original | Generalizar para "frente de trabalho" e `.orquestra/state.json` |
| 13 | Agentes do `sdd` não chamam outros agentes | O orquestrador é agente próprio do plugin, com `Agent` em `tools`. Dentro de subagente, a lista `Agent(tipo)` é ignorada, então a restrição de tipos vai no texto do agente |
| 14 | Se um filho pausa esperando trabalho próprio, o Claude Code deixa de contá-lo como ativo e, no fim do turno do orquestrador, força a entrega dele. O Monitor não segura o orquestrador. Isso aconteceu de verdade na versão 2.1.316 | Incluir `wait-reports.mjs`. O orquestrador espera em primeiro plano, cada filho grava relatório em arquivo conhecido e verificações longas rodam em primeiro plano. Testar esse caso |
| 15 | O orquestrador só enxerga a lista que recebeu ao nascer, e vaga livre fica parada, o que aconteceu duas vezes | Manter `queue` no estado, preenchida pela sessão principal a cada decisão aprovada, e usar a cobrança `VAGA LIVRE` do `wait-reports.mjs` |
| 16 | A sessão principal abriu um agente direto depois que o orquestrador encerrou, com a justificativa de que era "um agente só". O agente ficou ativo sem orquestrador, e o usuário precisou cobrar. Aconteceu de verdade em 01/11/2026 | A regra vale sem exceção e entra no `CLAUDE.md` do projeto gerado pelo setup e na skill `pilot`: sem orquestrador ligado, abrir um novo, mesmo para uma única tarefa. Texto em "SÓ O ORQUESTRADOR ABRE AGENTES", no prompt da seção 2 |
| 17 | O usuário tinha de ler a mensagem inteira para saber se precisava agir. Pedido real em 02/11/2026 | A regra entra no `CLAUDE.md` do projeto gerado pelo setup e na skill `pilot`: toda resposta termina com a linha visual de nada a fazer ou de sua vez. Texto em "TODA MENSAGEM AO USUÁRIO DIZ SE É A VEZ DELE", no prompt da seção 2 |
| 18 | A sessão principal não registrou o orquestrador em `agents`, e o painel mostrou "Fora de turno" com ele rodando. Só a role `orchestrator-agent` é reconhecida. Aconteceu de verdade em 02/11/2026 | A sessão principal registra o orquestrador no mesmo passo do disparo. Texto em "AO ABRIR O ORQUESTRADOR", no prompt da seção 2 |
| 19 | O orquestrador foi disparado com `isolation: "worktree"`. Os filhos herdaram o limite, git e escrita fora do worktree foram recusados, e a primeira rodada da F3 terminou sem código da T6. Aconteceu de verdade em 02/11/2026 | Orquestrador sempre sem `isolation`. Texto em "AO ABRIR O ORQUESTRADOR", no prompt da seção 2 |
| 20 | O uso de 5h passou de 90% sem ninguém agir: o aviso só dispara com mensagem na sessão principal, e o usuário percebeu antes. Aconteceu de verdade em 02/11/2026 | Gatilho em 85% dentro do `wait-reports.mjs`, com parada em ponto seguro sem esperar o usuário. Centralizar `USAGE_STOP_PERCENT` em `scripts/config.mjs`. Texto em "PARADA POR USO DE 5H", no prompt da seção 2 |

Fatos da documentação que sustentam a tabela: subagente pode criar subagentes até 3 níveis abaixo da conversa principal (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`), e os transcripts ficam em `~/.claude/projects/{project}/{sessionId}/subagents/agent-{agentId}.jsonl`.

## 4. Estrutura proposta

```text
orquestra/
├── .claude-plugin/plugin.json
├── agents/orchestrator.md
├── hooks/hooks.json
├── monitors/monitors.json
├── skills/
│   ├── pilot/SKILL.md
│   └── setup/SKILL.md
└── scripts/
    ├── config.mjs
    ├── context.mjs
    ├── context-check.mjs
    ├── event.mjs
    ├── session-start.mjs
    ├── statusline.mjs
    ├── wait-reports.mjs
    └── watch-agents.mjs
```

## 5. Arquivos novos, ainda não testados

**`.claude-plugin/plugin.json`**

```json
{
  "name": "orquestra",
  "version": "0.1.0",
  "description": "Orquestrador com até 2 agentes e handoff automático por limite de contexto"
}
```

**`hooks/hooks.json`**

```json
{
  "hooks": {
    "PostToolUse": [
      { "matcher": "*", "hooks": [{ "type": "command", "command": "node \"${CLAUDE_PLUGIN_ROOT}\"/scripts/context-check.mjs 2>/dev/null || true" }] }
    ],
    "UserPromptSubmit": [
      { "hooks": [{ "type": "command", "command": "node \"${CLAUDE_PLUGIN_ROOT}\"/scripts/context-check.mjs 2>/dev/null || true" }] }
    ],
    "SessionStart": [
      { "matcher": "startup|clear", "hooks": [{ "type": "command", "command": "node \"${CLAUDE_PLUGIN_ROOT}\"/scripts/session-start.mjs 2>/dev/null || true" }] }
    ]
  }
}
```

**`monitors/monitors.json`**: recurso experimental, que substitui armar o vigia à mão. Se não funcionar, a alternativa é a ferramenta Monitor, rearmada a cada 30 minutos.

```json
[
  {
    "name": "agent-context",
    "command": "node \"${CLAUDE_PLUGIN_ROOT}\"/scripts/watch-agents.mjs",
    "description": "Agentes perto do limite de contexto",
    "when": "on-skill-invoke:pilot"
  }
]
```

Atenção: com esse `when`, o vigia só liga quando `pilot` for invocada. A skill de abertura de trabalho precisa passar por ela, ou use `"always"`.

**`agents/orchestrator.md`**

```markdown
---
name: orchestrator
description: Conduz uma frente de trabalho com até 2 agentes abaixo dele e faz a troca deles por limite de contexto.
model: opus
tools: Agent, SendMessage, TaskStop, Read, Grep, Glob, Bash, Write, Edit
---

Você é o orquestrador. A sessão principal é o canal do usuário; você nunca fala
com o usuário diretamente.

- Mantenha até 2 agentes rodando quando houver trabalho pronto. Nunca mais que 2.
- Escolha o modelo pelo risco da tarefa: haiku para mecânico, sonnet para o padrão,
  opus quando o erro for caro ou difícil de notar.
- Evite conflito entre agentes: cada um com seu worktree, e recursos compartilhados
  como portas e contêineres nunca em uso duplo.
- Registre cada agente em `.orquestra/state.json`, com escrita atômica: papel,
  tarefa, modelo, agentId e início.
- Ao receber da sessão principal o aviso de limite de um agente, conduza o ciclo de
  "Handoff de agente" da skill pilot.
- Sem commit nem push, a menos que a tarefa diga expressamente que foi autorizado.
- Decisões que dependem do usuário voltam no seu relatório, como proposta com
  recomendação.
- Ao fim de cada agente, leia `queue` e preencha a vaga antes de voltar a esperar.
  A linha `VAGA LIVRE` do `wait-reports.mjs` é ordem.
- Não termine o turno com filho sem relatório: espere com `wait-reports.mjs`, em
  primeiro plano, repetindo enquanto a saída for `aguardando`.
- Relatório final curto e factual. Se algo não rodou, diga isso.
```

**`skills/setup/SKILL.md`** deve: ler a `statusLine` atual, salvar em `previous-statusline.json`, copiar a barra para o caminho estável, **mostrar a alteração e pedir confirmação**, e gravar:

```json
{
  "statusLine": {
    "type": "command",
    "command": "node ~/.claude/orquestra/statusline.mjs",
    "padding": 0,
    "refreshInterval": 5
  }
}
```

Também deve criar `.orquestra/state.json` e `docs/handoffs/` no projeto, e acrescentar ao `CLAUDE.md` do projeto as regras de hierarquia e o limite de 2 agentes, porque um `CLAUDE.md` na raiz do plugin não é carregado. O texto precisa dizer, com estas palavras: "Todo agente é aberto pelo orquestrador, que fica ligado enquanto houver agente ativo. A sessão principal só abre o orquestrador, mesmo para uma tarefa de um agente só."

## 6. Código original

Copiado sem alterações do projeto. Contém caminhos e nomes do projeto original: aplique a seção 3.

### `.claude/skills/pilot/SKILL.md`

Skill que define handoff, ponto seguro, retomada e troca de agentes.

`````markdown
---
name: pilot
description: Passa o trabalho de um chat para outro sem perder estado. Use `/pilot handoff [épico]` para registrar onde paramos e `/pilot retomar [épico]` para continuar depois do `/clear` ou em um chat novo. Use também sempre que o aviso de contexto perto de 30% aparecer.
argument-hint: handoff|retomar [épico, ex.: E0]
---

# /pilot

Pedido: `$ARGUMENTS`

Se o primeiro termo for `handoff`, siga **Handoff**. Se for `retomar`, siga **Retomar**. Sem épico, use o épico com status `doing` em `docs/board.json`. Se houver mais de um, use o da onda atual.

## Uso de 5h perto do fim

A parada começa em **85%**, sem esperar o usuário: registrar tudo não destrói nada, e 90% deixa pouca margem. O `wait-reports.mjs` imprime `PARADA POR USO`, e o orquestrador não abre mais agentes, pede a cada filho que termine o passo atual e grave o handoff, espera os relatórios, grava o seu e encerra. A sessão principal então segue **Handoff** e avisa o usuário: percentual, horário em que a janela renova e o que ficou pendente. Sem orquestrador ligado, ao ver o aviso, a sessão principal não começa trabalho novo e faz o mesmo. O usuário pode mandar continuar. Diferente do contexto, trocar de chat não devolve uso: o objetivo é deixar tudo registrado antes de a janela acabar. Agentes da mesma conta consomem a mesma janela.

## Ponto seguro

Ao ver o aviso de contexto, não pare no meio de uma ação. Termine só o que já está em andamento e não comece frente nova.

É seguro quando **tudo** isto for verdade:

- Nenhum agente em andamento. Agentes em segundo plano avisam só o chat que os criou, então um chat novo não recebe o resultado.
- Nenhuma alteração pela metade: migration aplicada e testada, testes no estado conhecido, sem edição interrompida.
- Resultados de agentes já lidos e registrados no `docs/board.json`.
- Nenhuma pergunta aberta só na conversa: o que depende do usuário virou item em `decisions`.

**Limite duro:** a 40% de contexto, faça o handoff mesmo sem ponto seguro e liste no arquivo tudo o que ficou aberto, inclusive agentes em andamento e onde ler o resultado deles.

Enquanto espera o ponto seguro, avise o usuário em uma linha: percentual atual e o que falta para o ponto seguro.

## Handoff

1. Leia `docs/board.json` e rode `git status --short` no projeto e em cada worktree de `.claude/worktrees/`.
2. Crie `docs/handoffs/AAAA-MM-DD-HHMM-<épico>.md` com o modelo abaixo. Fatos verificados, não impressões. Sem valores financeiros, dados pessoais ou segredos.
3. No `docs/board.json`, com escrita atômica (`.tmp` + rename), grave `handoff: { "file", "epic", "at", "status": "open" }` . Registre o fim da sessão: `node tools/pilot/event.mjs "Orquestrador encerrou a própria sessão em <percentual>. Handoff: <arquivo>"`.
4. Atualize `docs/HANDOFF.md` com um ponteiro para o arquivo.
5. Não faça commit nem push: o trabalho fica no disco e nos worktrees. Commit continua exigindo autorização do usuário.
6. Termine a resposta com um bloco pronto para o usuário:

   > Rode `/clear` e depois: `/pilot retomar <épico>`

### Modelo do arquivo

```markdown
# Handoff <épico> · <data e hora>

Contexto ao sair: <percentual>. Ponto seguro: <sim, ou o que ficou aberto>.

## Objetivo agora
<uma frase>

## Feito e verificado
- <entrega> · <como foi verificada, comando e resultado>

## Em andamento
- <tarefa> · <dono> · <worktree ou caminho> · <estado>

## Agentes
- <papel, modelo, agent id> · <rodando ou concluído> · <onde ler o resultado>

## Decisões
- Abertas no painel: <ids>
- Combinados com o usuário que ainda não estão em nenhum documento: <lista>

## Próximo passo exato
1. <primeira ação, com arquivo e comando>

## Não refazer
- <o que já foi tentado, e por quê>

## Ligar de novo no chat novo
- Painel em http://127.0.0.1:4310: `node tools/board/server.mjs` se estiver fora do ar.
- Monitor de decisões: `node tools/board/watch.mjs`.
```

## Retomar

1. Leia `docs/board.json`. Use `handoff.file`; se o épico pedido for outro, procure o arquivo mais recente desse épico em `docs/handoffs/`. Se não houver, diga isso e pare.
2. Leia o arquivo e confira contra o estado real: `git status --short`, worktrees e `decisions`. Se algo divergir, o estado real manda; avise a divergência.
3. Para agente listado como rodando, confira se ele produziu resultado. Se o transcript parou, trate a tarefa como não concluída.
4. Religue painel e monitor.
5. Grave `handoff.status: "taken"` no `docs/board.json` e registre: `node tools/pilot/event.mjs "Novo orquestrador assumiu de <arquivo>"`.
6. Diga ao usuário, em até 5 linhas: onde estamos, o próximo passo e o que depende dele. Continue pelo próximo passo, respeitando os gates do `CLAUDE.md`.

## Handoff de agente

A sessão principal mantém armado um Monitor com `node tools/pilot/watch-agents.mjs` (`timeout_ms: 1800000`) enquanto houver agente rodando, e rearma quando expirar. Aviso de agente abaixo do orquestrador é repassado a ele por `SendMessage`; ele conduz o ciclo. Aviso do próprio orquestrador é conduzido pela sessão principal. O agente não decide parar sozinho.

**Orquestrador não termina o turno enquanto houver filho sem relatório.** Se um filho pausar para esperar trabalho próprio, o Claude Code deixa de contar esse filho como ativo e, ao fim do turno do orquestrador, força a entrega dele. O Monitor não o mantém vivo. Por isso:

- Todo filho grava o relatório em arquivo conhecido, em `docs/handoffs/`.
- O orquestrador espera em primeiro plano com `node tools/pilot/wait-reports.mjs <arquivos>` e repete enquanto a saída for `aguardando`.
- Filhos rodam verificações longas em primeiro plano, sem pausar em segundo plano.

**Vaga livre com trabalho pronto não pode ficar parada.** O orquestrador só enxerga o que recebeu ao nascer, então o trabalho pronto fica em `queue`, no `docs/board.json`, com `id`, `status` (`ready`, `running`, `done`, `blocked`), `agent`, `model`, `task` e `report`. A sessão principal põe ali toda decisão aprovada que gere trabalho. Ao fim de cada agente, antes de voltar a esperar, o orquestrador lê `queue` e `decisions` e preenche a vaga. O `wait-reports.mjs` cobra isso com a linha `VAGA LIVRE`.

Quando o vigia emitir uma linha para um agente:

1. **Pedir:** registre `node tools/pilot/event.mjs "Pediu handoff a <papel> em <tokens> mil tokens"` e, com `SendMessage`, peça que termine o passo atual sem começar outro, deixe testes e arquivos coerentes e escreva `docs/handoffs/agente-<id>.md` no projeto principal: feito e verificado, o que falta, arquivos tocados, comandos de verificação e próximo passo exato. Se não puder escrever arquivos, o conteúdo vai no relatório final.
2. **Encerrar:** ao receber o relatório, confira se o handoff existe. Se o agente ignorar o pedido e seguir trabalhando, use `TaskStop` e registre no arquivo o que ficou incompleto. Trabalho no disco e no worktree continua lá. Registre `node tools/pilot/event.mjs "Encerrou <papel>"`.
3. **Reabrir:** dispare um agente novo do mesmo tipo e modelo, sem `isolation`, indicando o mesmo worktree e o arquivo de handoff. Quem assume confere o estado real antes de continuar. Nunca retome o agente antigo com `SendMessage`: ele traz o contexto cheio junto.
4. **Registrar:** atualize `agents` no `docs/board.json`, com o `agentId` novo, e rode `node tools/pilot/event.mjs "Abriu novo <papel> a partir do handoff"`. A troca é um por um, então `maxParallelAgents` se mantém.
`````

### `tools/pilot/statusline.mjs`

Grava percentual e uso de 5h, e chama a barra do usuário.

`````js
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Só a barra de status recebe o percentual exato, então ela o guarda para o hook ler. A barra continua sendo a do usuário.
const stateDir = join(dirname(fileURLToPath(import.meta.url)), 'state');
const raw = readFileSync(0, 'utf8');

try {
  const { session_id: id, context_window: ctx, rate_limits: limits } = JSON.parse(raw);
  if (id && ctx?.used_percentage != null) {
    mkdirSync(stateDir, { recursive: true });
    const state = {
      usedPercent: ctx.used_percentage,
      windowSize: ctx.context_window_size,
      fiveHourPercent: limits?.five_hour?.used_percentage ?? null,
      fiveHourResetsAt: limits?.five_hour?.resets_at ?? null,
      sevenDayPercent: limits?.seven_day?.used_percentage ?? null,
      sevenDayResetsAt: limits?.seven_day?.resets_at ?? null,
      at: new Date().toISOString(),
    };
    writeFileSync(join(stateDir, `ctx-${id.replace(/\W/g, '')}.json`), JSON.stringify(state));
  }
} catch {
  // A barra nunca pode quebrar por causa do medidor.
}

spawnSync('bash', [join(homedir(), '.claude', 'statusline.sh')], { input: raw, stdio: ['pipe', 'inherit', 'inherit'] });
`````

### `tools/pilot/context-check.mjs`

Hook que avisa a sessão principal.

`````js
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Hook PostToolUse e UserPromptSubmit da sessão principal. Quem vigia os agentes é o orquestrador, com watch-agents.mjs.
const LIMIT_PERCENT = 28;
const STEP_PERCENT = 5;
const FIVE_HOUR_PERCENT = 90;

const stateDir = join(dirname(fileURLToPath(import.meta.url)), 'state');
const readJson = (path) => {
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return null; }
};

// Reavisa só ao mudar de faixa, para não repetir a mensagem a cada ferramenta.
const shouldNotify = (id, band) => {
  const path = join(stateDir, `band-${id}.json`);
  const last = readJson(path)?.band ?? -1;
  if (band !== last) {
    mkdirSync(stateDir, { recursive: true });
    writeFileSync(path, JSON.stringify({ band }));
  }
  return band > last;
};

const contextWarning = (id, state) => {
  const band = state.usedPercent < LIMIT_PERCENT ? -1 : Math.floor((state.usedPercent - LIMIT_PERCENT) / STEP_PERCENT);
  if (!shouldNotify(id, band)) return null;
  const percent = Math.round(state.usedPercent);
  return {
    notice: `Contexto em ${percent}%: no próximo ponto seguro, faço o handoff e recomendo /clear e /pilot retomar.`,
    context: `Contexto da sessão principal em ${percent}%, perto do limite de 30%. Siga a skill pilot: avalie o ponto seguro, faça o handoff e recomende ao usuário /clear e /pilot retomar.`,
  };
};

const fiveHourWarning = (id, state) => {
  const { fiveHourPercent: used, fiveHourResetsAt: resetsAt } = state;
  if (used == null) return null;
  const expired = resetsAt != null && resetsAt * 1000 <= Date.now();
  const band = expired || used < FIVE_HOUR_PERCENT ? -1 : Math.floor((used - FIVE_HOUR_PERCENT) / STEP_PERCENT);
  if (!shouldNotify(`fivehour-${id}`, band)) return null;
  const percent = Math.round(used);
  const reset = resetsAt ? ` A janela renova às ${new Date(resetsAt * 1000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.` : '';
  return {
    notice: `Uso de 5h em ${percent}%: sugerindo um handoff.${reset}`,
    context: `Uso da janela de 5h em ${percent}%, acima de ${FIVE_HOUR_PERCENT}%.${reset} Siga a skill pilot: sugira o handoff ao usuário e não comece trabalho novo sem a resposta dele.`,
  };
};

try {
  const event = JSON.parse(readFileSync(0, 'utf8'));
  const id = String(event.session_id).replace(/\W/g, '');
  const state = !event.agent_id && readJson(join(stateDir, `ctx-${id}.json`));
  if (state) {
    const warnings = [contextWarning(id, state), fiveHourWarning(id, state)].filter(Boolean);
    if (warnings.length) {
      process.stdout.write(JSON.stringify({
        systemMessage: warnings.map((w) => w.notice).join(' '),
        hookSpecificOutput: { hookEventName: event.hook_event_name, additionalContext: warnings.map((w) => w.context).join(' ') },
      }));
    }
  }
} catch {
  // O medidor nunca pode travar o trabalho do orquestrador.
}
`````

### `tools/pilot/context.mjs`

Lê o uso de tokens nos transcripts dos agentes.

`````js
import { closeSync, fstatSync, openSync, readdirSync, readFileSync, readSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// A janela do subagente não é informada. Opus, Sonnet e Haiku atuais têm 1M por padrão, igual ao medido na sessão principal.
const WINDOW_TOKENS = 1_000_000;
export const LIMIT_TOKENS = 280_000;
const TAIL_BYTES = 1024 * 1024;

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', '..');
const projectDir = join(homedir(), '.claude', 'projects', root.replace(/\W/g, '-'));

const readTail = (path) => {
  const fd = openSync(path, 'r');
  try {
    const { size } = fstatSync(fd);
    const length = Math.min(size, TAIL_BYTES);
    const buffer = Buffer.alloc(length);
    readSync(fd, buffer, 0, length, size - length);
    return buffer.toString('utf8');
  } finally {
    closeSync(fd);
  }
};

export const lastUsage = (path) => {
  for (const line of readTail(path).split('\n').reverse()) {
    if (!line.includes('"usage"')) continue;
    let message;
    try { message = JSON.parse(line).message; } catch { continue; }
    const u = message?.usage;
    if (u) return { tokens: (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0), model: message.model ?? '' };
  }
  return null;
};

const latestSession = () => readdirSync(projectDir).filter((f) => f.endsWith('.jsonl'))
  .map((f) => ({ id: f.replace(/\.jsonl$/, ''), at: statSync(join(projectDir, f)).mtimeMs }))
  .sort((a, b) => b.at - a.at)[0]?.id;

export const subagentsDir = () => {
  const id = latestSession();
  return id && join(projectDir, id, 'subagents');
};

export const mainPercent = () => {
  const id = latestSession()?.replace(/\W/g, '');
  try { return JSON.parse(readFileSync(join(here, 'state', `ctx-${id}.json`), 'utf8')).usedPercent; } catch { return null; }
};

// O limite é da conta, então vale a leitura mais recente de qualquer sessão.
export const accountUsage = () => {
  try {
    const dir = join(here, 'state');
    const newest = readdirSync(dir).filter((f) => f.startsWith('ctx-'))
      .map((f) => ({ f, at: statSync(join(dir, f)).mtimeMs }))
      .sort((a, b) => b.at - a.at)[0];
    const s = JSON.parse(readFileSync(join(dir, newest.f), 'utf8'));
    return {
      fiveHour: { percent: s.fiveHourPercent ?? null, resetsAt: s.fiveHourResetsAt ?? null },
      sevenDay: { percent: s.sevenDayPercent ?? null, resetsAt: s.sevenDayResetsAt ?? null },
      at: s.at,
    };
  } catch {
    return null;
  }
};

export const agentContext = (agentId) => {
  try {
    const usage = lastUsage(join(subagentsDir(), `agent-${agentId}.jsonl`));
    return usage && { percent: (usage.tokens / WINDOW_TOKENS) * 100 };
  } catch {
    return null;
  }
};
`````

### `tools/pilot/watch-agents.mjs`

Vigia dos agentes.

`````js
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { LIMIT_TOKENS, lastUsage, subagentsDir } from './context.mjs';

// Emite uma linha quando um agente em atividade chega perto do limite. O orquestrador roda isto e conduz o handoff.
const ACTIVE_MS = 3 * 60 * 1000;
const POLL_MS = 15 * 1000;

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); return i < 0 ? null : args[i + 1]; };
const onlyLimit = Number(flag('--limit-tokens')) || null;
const warned = new Set();

const scan = () => {
  const dir = subagentsDir();
  let files;
  try { files = readdirSync(dir).filter((f) => f.endsWith('.jsonl')); } catch { return; } // sessão ainda sem agentes
  for (const file of files) {
    const id = file.replace(/^agent-|\.jsonl$/g, '');
    const path = join(dir, file);
    if (warned.has(id) || Date.now() - statSync(path).mtimeMs > ACTIVE_MS) continue;
    const usage = lastUsage(path);
    if (!usage) continue;
    const limit = onlyLimit ?? LIMIT_TOKENS;
    if (usage.tokens < limit) continue;
    warned.add(id);
    let type = 'desconhecido';
    try { type = JSON.parse(readFileSync(path.replace(/\.jsonl$/, '.meta.json'), 'utf8')).agentType ?? type; } catch { /* sem meta */ }
    console.log(`agente ${id} (${type}, ${usage.model}): ${Math.round(usage.tokens / 1000)} mil tokens, limite ${Math.round(limit / 1000)} mil. Conduzir o handoff.`);
  }
};

scan();
if (!args.includes('--once')) setInterval(scan, POLL_MS);
`````

### `tools/pilot/wait-reports.mjs`

Mantém o orquestrador ativo enquanto espera relatórios.

`````js
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { accountUsage } from './context.mjs';

// Uso: node tools/pilot/wait-reports.mjs <arquivo> [<arquivo>...]. Bloqueia até um relatório aparecer ou o prazo vencer.
// O orquestrador roda isto em primeiro plano: ao terminar o turno com filhos pausados, o Claude Code força a entrega dele.
const MAX_MS = 170 * 1000;
const POLL_MS = 2000;
const USAGE_STOP_PERCENT = 85;
const boardPath = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'board.json');

const files = process.argv.slice(2);
if (!files.length) throw new Error('informe ao menos um arquivo de relatório');

// A cada saída, cobra a vaga livre: sem isto, o orquestrador só enxerga a lista que recebeu ao nascer.
const slotNotice = () => {
  try {
    const board = JSON.parse(readFileSync(boardPath, 'utf8'));
    const running = board.agents.filter((a) => a.role !== 'orchestrator-agent').length;
    const free = board.maxParallelAgents - running;
    const ready = (board.queue ?? []).filter((t) => t.status === 'ready');
    if (free > 0 && ready.length) console.log(`VAGA LIVRE: ${free} de ${board.maxParallelAgents}. Abra agora: ${ready.slice(0, free).map((t) => t.id).join(', ')} (ver queue no board).`);
    else if (free > 0) console.log(`Vaga livre sem tarefa na fila: ${free}. Registre isso no relatório e proponha trabalho.`);
  } catch {
    // Board em troca atômica; a próxima espera cobra.
  }
};

// Parar antes de 90% deixa margem para os filhos terminarem o passo e gravarem o handoff.
const usageStop = () => {
  const { percent, resetsAt } = accountUsage()?.fiveHour ?? {};
  if (percent == null || percent < USAGE_STOP_PERCENT) return false;
  if (resetsAt && resetsAt * 1000 <= Date.now()) return false;
  const hour = resetsAt ? new Date(resetsAt * 1000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : null;
  console.log(`PARADA POR USO: 5h em ${Math.round(percent)}%, gatilho ${USAGE_STOP_PERCENT}%.${hour ? ` Renova às ${hour}.` : ''} Não abra agente novo. Peça a cada filho que termine o passo atual e grave o handoff, espere os relatórios, grave o seu e encerre.`);
  return true;
};

const notices = () => {
  if (!usageStop()) slotNotice();
};

const started = Date.now();
const check = () => {
  const ready = files.filter((f) => existsSync(f));
  if (ready.length) {
    console.log(`pronto: ${ready.join(', ')}`);
    notices();
    process.exit(0);
  }
  if (Date.now() - started >= MAX_MS) {
    console.log('aguardando: nenhum relatório ainda. Rode de novo; não termine o turno.');
    notices();
    process.exit(0);
  }
};

check();
setInterval(check, POLL_MS);
`````

### `tools/pilot/event.mjs`

Registra marcos na linha do tempo.

`````js
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Uso: node tools/pilot/event.mjs "Encerrou Desenvolvimento em 281 mil tokens". Registra o marco de handoff na linha do tempo.
const boardPath = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'board.json');
const text = process.argv[2]?.trim();
if (!text) throw new Error('informe o texto do evento');

const board = JSON.parse(readFileSync(boardPath, 'utf8'));
const at = new Date().toISOString();
board.timeline.push({ at, role: 'orchestrator', kind: 'handoff', text });
board.updatedAt = at;
writeFileSync(`${boardPath}.tmp`, `${JSON.stringify(board, null, 2)}\n`);
renameSync(`${boardPath}.tmp`, boardPath);
`````

### `tools/pilot/session-start.mjs`

Lembra de handoff em aberto ao abrir o chat.

`````js
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Hook SessionStart. Usa só systemMessage: o usuário vê o lembrete e nada entra no contexto do modelo.
const boardPath = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'board.json');

try {
  const { handoff } = JSON.parse(readFileSync(boardPath, 'utf8'));
  if (handoff?.status === 'open') {
    process.stdout.write(JSON.stringify({ systemMessage: `Handoff em aberto. Para continuar, rode: /pilot retomar ${handoff.epic}` }));
  }
} catch {
  // Sem painel legível, o chat abre normalmente.
}
`````

### `~/.claude/statusline.sh`

A barra de status em si: modelo, contexto, janelas de 5h e 7 dias, pasta e branch. Exige jq.

`````bash
#!/usr/bin/env bash
# Status line em 2 linhas:
#   1: modelo | contexto | janela 5h | janela 7d
#   2: pasta | branch
input=$(cat)

# Cores em RGB 24 bits: ciano #5FD7FF, roxo #D787FF, pêssego #FFAF5F, cinza #585858
RESET=$'\e[0m'; DIM=$'\e[2m'; BOLD=$'\e[1m'
CYAN=$'\e[38;2;95;215;255m'; MAGENTA=$'\e[38;2;215;135;255m'; PEACH=$'\e[38;2;255;175;95m'

# Cor por faixa de uso
color_for() {
  local p=${1%.*}
  if   (( p < 20 )); then printf '\e[38;2;0;215;135m'    # verde #00D787
  elif (( p < 40 )); then printf '\e[38;2;175;215;0m'   # verde-limão #AFD700
  elif (( p < 60 )); then printf '\e[38;2;255;215;0m'   # amarelo #FFD700
  elif (( p < 80 )); then printf '\e[38;2;255;135;0m'   # laranja #FF8700
  else                    printf '\e[38;2;255;0;0m'   # vermelho #FF0000
  fi
}

# Barra contínua de 10 células: bloco cheio colorido + fração parcial + trilho cinza
GRAY=$'\e[38;2;88;88;88m'
PARTIAL=("" "▏" "▎" "▍" "▌" "▋" "▊" "▉")
bar() {
  local p=${1%.*} width=10 eighths full part i out=""
  (( p < 0 )) && p=0; (( p > 100 )) && p=100
  eighths=$(( p * width * 8 / 100 ))
  full=$(( eighths / 8 )); part=$(( eighths % 8 ))
  (( p > 0 && eighths == 0 )) && part=1
  local c; c=$(color_for "$p")
  out+="$c"
  for ((i=0; i<full; i++)); do out+="█"; done
  local used=$full
  if (( part > 0 )); then out+="${PARTIAL[$part]}"; used=$((used+1)); fi
  out+="$GRAY"
  for ((i=used; i<width; i++)); do out+="░"; done
  printf '%s%s %s%d%%%s' "$out" "$RESET" "$c" "$p" "$RESET"
}

# Tempo restante até resets_at (epoch em segundos)
remaining() {
  local reset=$1 now diff d h m
  [[ -z "$reset" || "$reset" == "null" ]] && return
  now=$(date +%s); diff=$(( ${reset%.*} - now )); (( diff < 0 )) && diff=0
  d=$(( diff / 86400 )); h=$(( diff % 86400 / 3600 )); m=$(( diff % 3600 / 60 ))
  if   (( d > 0 )); then printf ' %s⏱ %dd%02dh%s' "$DIM" "$d" "$h" "$RESET"
  elif (( h > 0 )); then printf ' %s⏱ %dh%02dm%s' "$DIM" "$h" "$m" "$RESET"
  else                   printf ' %s⏱ %dm%s' "$DIM" "$m" "$RESET"
  fi
}

dir=$(jq -r '.workspace.current_dir // .cwd // empty' <<<"$input")
model=$(jq -r '.model.display_name // .model.id // empty' <<<"$input")
ctx=$(jq -r '.context_window.used_percentage // empty' <<<"$input")
p5=$(jq -r '.rate_limits.five_hour.used_percentage // empty' <<<"$input")
r5=$(jq -r '.rate_limits.five_hour.resets_at // empty' <<<"$input")
p7=$(jq -r '.rate_limits.seven_day.used_percentage // empty' <<<"$input")
r7=$(jq -r '.rate_limits.seven_day.resets_at // empty' <<<"$input")

SEP=" ${DIM}│${RESET} "

# Linha 1: modelo, contexto e janelas de uso
line1=""
[[ -n "$model" ]] && line1+="${PEACH}🤖 ${model}${RESET}${SEP}"
line1+="ctx $(bar "${ctx:-0}")"
[[ -n "$p5" ]] && line1+="${SEP}5h $(bar "$p5")$(remaining "$r5")"
[[ -n "$p7" ]] && line1+="${SEP}7d $(bar "$p7")$(remaining "$r7")"

# Linha 2: pasta e branch
line2="${BOLD}${CYAN}📁 $(basename "${dir:-$PWD}")${RESET}"
branch=$(git -C "${dir:-$PWD}" --no-optional-locks branch --show-current 2>/dev/null)
[[ -n "$branch" ]] && line2+="${SEP}${MAGENTA}⎇ ${branch}${RESET}"

printf '%s\n%s' "$line1" "$line2"
`````

## 7. Como provar que funciona

Rode em um projeto descartável, com tarefas de teste baratas:

1. **Validação:** `claude plugin validate .` passa sem erro.
2. **Carga:** com `claude --plugin-dir <pasta>`, `/orquestra:pilot`, `/orquestra:setup` e o agente `orquestra:orchestrator` aparecem.
3. **Barra:** depois do setup, a barra do usuário aparece igual a antes, e o estado da sessão é gravado em `~/.claude/orquestra/state/`.
4. **Aviso da sessão principal:** baixar `LIMIT_PERCENT` em `config.mjs` e confirmar que o hook avisa uma única vez por faixa.
5. **Duas sessões:** abrir duas sessões no mesmo projeto e confirmar que uma não lê o estado da outra.
6. **Vigia:** rodar `watch-agents.mjs --limit-tokens 1` com orquestrador e agente ativos, e confirmar que os dois aparecem. O texto "conduzir o handoff" nesse modo é só efeito do limite artificial.
7. **Ciclo real:** com limite baixo em uma tarefa com vários passos, confirmar nesta ordem: pedido enviado, `docs/handoffs/agente-<id>.md` criado, agente antigo encerrado, agente novo do mesmo tipo e modelo aberto, tarefa concluída, nenhum trabalho perdido, nunca mais de 2 agentes abaixo do orquestrador.
8. **Filho pausado:** fazer um filho rodar um comando em segundo plano e parar para esperar, sem outro filho ativo. O orquestrador precisa continuar vivo até receber o relatório.
9. **Vaga livre:** terminar um agente com tarefa pronta na fila e confirmar que o orquestrador abre a próxima sem instrução nova.
10. **Agente que ignora o pedido:** confirmar que `TaskStop` encerra e que o incompleto fica registrado.
11. **Handoff do orquestrador:** repetir o ciclo no próprio orquestrador, conduzido pela sessão principal.
12. **Retomada:** `/clear` e `/orquestra:pilot retomar <frente>`, conferindo que o estado real é lido e que divergências são avisadas.
13. **Pedido pequeno sem orquestrador:** com o orquestrador já encerrado, pedir um ajuste de um agente só. A sessão principal precisa abrir um orquestrador novo, e o agente precisa nascer dele e terminar antes de ele encerrar.

## 8. Limites conhecidos

- **Se a sessão principal fechar, a equipe abaixo dela para.** Agentes em segundo plano também só avisam o chat que os criou, por isso nenhum handoff da sessão principal deve acontecer com agente rodando, salvo no limite duro.
- **Entrega forçada do orquestrador.** O comportamento é interno do Claude Code e pode mudar entre versões. Repita o teste do filho pausado a cada atualização.
- **O uso é compartilhado.** Orquestrador em Opus mais 2 agentes consomem a mesma janela de 5h, e isso esgota rápido.
- **Janela do subagente é suposição.** A documentação não informa o tamanho por subagente; o limite em tokens precisa ser revisto ao mudar de modelo.
- **Formato do transcript não é contrato público.** `lastUsage` lê campos do `.jsonl`, e uma versão nova do Claude Code pode mudá-los. O vigia silencioso seria o pior caso, então vale um teste de fumaça a cada atualização.
- **`experimental.monitors` pode mudar de formato.**
- **Instruções em plugin:** há campos de agente que plugins podem não aceitar, então confira o cabeçalho de `orchestrator.md` com `claude plugin validate`.

## Fontes

- [Referência de plugins](https://code.claude.com/docs/en/plugins-reference)
- [Subagentes](https://code.claude.com/docs/en/sub-agents)
- [Barra de status](https://code.claude.com/docs/en/statusline)
