# Decisões do painel

Regras sobre como o painel de estratégia funciona (votação, telas, registro, orquestrador). Não ficam no banco do painel, que guarda só o produto (pedido do Leonardo em 28/11/2026). Numeração original mantida.

## D01 · Painel como base de estratégia (2026-11-28)

Este repositório é o painel de estratégia e conhecimento do Rock Mall: estudos, benchmarks, problemas, soluções e roadmap de habilitação com MVP. O código do Rock Mall nasce depois.

Por quê: Refinar o negócio antes de construir.

## D02 · Estudo de 24/11 como base (2026-11-28)

O estudo em HTML de 24/11/2026 é a única fonte do Rock Mall (não há repositório rock-mall-core-api). Fica em contexto/estudo-rock-mall/.

Por quê: Conferido em 28/11/2026.

## D03 · Replicável sem dependências (2026-11-28)

Painel e orquestrador rodam só com Node 18+: sem npm install, build, banco ou outro binário. Copiar a pasta e rodar node painel/server.mjs.

Por quê: Pedido do Leonardo: extremamente simples de replicar em outro computador.

## D04 · REA audita o estudo (2026-11-28)

O REA colhe boas práticas e audita se o que o estudo decidiu faz sentido para o negócio e segue o mercado. Rodada 1: Saleor, Medusa v2, Mercur, Vendure, Shopware. Rodada 2: Magento, Sylius, Akeneo.

Por quê: 

## D07 · Orquestrador no projeto (2026-11-28)

O orquestrador segue o guia de orquestracao-agentes, com scripts dentro deste repositório e sem empacotar plugin agora; lê a fila de dados/estudos.json.

Por quê: O empacotamento como plugin nunca foi provado.

## D08 · Solução exige problema (2026-11-28)

O formulário de solução exige ao menos um problema ligado.

Por quê: Item 1 do handoff: toda solução responde a um problema.

## D09 · As 18 soluções sem problema (2026-11-28)

Criar 2 problemas ("o piloto precisa vender ponta a ponta" e "não temos receita além da comissão") e marcar as demais como habilitador, ligado ao problema que destravam.

Por quê: Dado de 28/11: 18 de 60 soluções sem problema.

## D10 · Itens atuais entram para revisão (2026-11-28)

Os 16 problemas e as 60 soluções atuais entram como proposto/rascunho e passam pela revisão dos dois.

Por quê: O estudo de 24/11 é premissa a auditar, não verdade.

## D11 · Solução também tem aprovação dupla (2026-11-28)

A solução precisa dos votos do Leonardo e do Matheus antes de ir ao roadmap.

Por quê: É onde a viabilidade técnica pesa.

## D12 · Aprovação por papel (2026-11-28)

A aprovação é Leonardo (negócio) e Matheus (técnica), por papel, não qualquer 2 pessoas.

Por quê: Se o time crescer, troca o titular do papel, não a regra.

## D15 · Gantt só provável (2026-11-28)

O Gantt mostra o cenário provável; o máximo aparece como sombra na barra.

Por quê: Mais legível que dois Gantts.

## D16 · Cadastro: é o mesmo problema (2026-11-28)

Ao cadastrar um problema, a página procura semelhantes. Se for o mesmo, não cria outro: a evidência nova entra no problema existente, com autor e data, e vira linha em Mudanças.

Por quê: Fortalece o problema existente em vez de duplicar.

## D17 · Cadastro: é outro problema (2026-11-28)

Se for outro, é obrigatório escrever o que o diferencia do semelhante; o novo guarda a ligação diferenteDe e os dois aparecem lado a lado na votação.

Por quê: Evita duplicata disfarçada.

## D18 · Quem decide a semelhança (2026-11-28)

Quem está cadastrando decide na hora; como todo problema novo entra como proposto e precisa dos dois votos, o outro confirma ou contesta na votação.

Por quê: Sem etapa extra; a aprovação dupla já cobre.

## D19 · Problemas vindos de agentes (2026-11-28)

Problemas encontrados por agentes passam pela mesma checagem, mas o agente nunca decide se é o mesmo: grava proposto com a lista de semelhantes e uma pessoa decide na revisão.

Por quê: Decisão de negócio fica com humanos.

## D20 · Três votos: aprovar, pedir ajuste, descartar (2026-11-28)

Cada papel vota Aprovar, Pedir ajuste (comentário obrigatório; o voto deixa de valer quando o texto do item muda) ou Descartar (motivo obrigatório). Aprovado ou descartado só com os dois votos iguais; com um descarte só, o item fica 'descarte proposto'.

Por quê: Brief do item 2 confirmado pelo Leonardo.

## D21 · Roadmap com solução não aprovada (2026-11-28)

Dá para planejar com solução ainda não aprovada; o card mostra 'falta aprovação'. O MVP só conta como fechado quando todas as soluções dele estiverem aprovadas.

Por quê: Não travar o planejamento enquanto a votação anda.

## D22 · Fila de revisão e revisão humana explicada (2026-11-28)

A votação acontece na tela 'Para eu votar', um item por vez, com o que está sendo decidido, a evidência, o peso e o efeito de cada voto em linguagem simples. Tudo que humano valida no painel precisa vir muito bem explicado.

Por quê: A IA cria mais rápido do que humanos revisam; a revisão não pode virar carimbo.

## D23 · O Produto (contexto) (2026-11-28)

O painel monta, a partir do banco, um documento de contexto do produto (problemas, soluções, estados, roadmap, decisões, pendências) para copiar ou baixar em .md e usar com IA. Ele se atualiza sozinho.

Por quê: Pedido do Leonardo em 28/11.

## D24 · Reorganização do painel (2026-11-28)

Uma caixa só para o que espera vocês ('Esperando vocês': perguntas abertas, problemas e soluções). 'Decisões' vira só o registro. Pendências com outros times ficam em Insumos como 'Pendências externas' e aparecem na solução e no cronograma como 'travada por'.

Por quê: Decisões, perguntas e pendências estavam misturadas e espalhadas depois da aprovação dupla.

## D25 · Painel só com produto (2026-11-28)

Decisões, Mudanças e O Produto (contexto) mostram só o produto. Decisão sobre o painel fica neste arquivo e no HANDOFF.md; o código não registra em Mudanças ações sobre a ferramenta.

Por quê: o painel é a fonte do contexto do produto para pessoas e IA.
## D13 · Sprint de 2 semanas no Gantt (2026-11-28)

O Gantt usa sprints de 2 semanas a partir de 11/01/2027. Saiu do registro de produto em 28/11: é configuração do cronograma do painel.

## D14 · Feriados no Gantt (2026-11-28)

O Gantt desconta Carnaval (08–09/02/2027) e recesso de fim de ano (21/12 a 03/01). Saiu do registro de produto em 28/11.

## D26 · Decisão só com os dois (2026-11-28)

Nenhuma decisão de produto é tomada por uma pessoa só, nem por estudo ou agente. Pergunta aberta vira decisão quando Leonardo e Matheus escolhem a mesma opção; cada resposta é um voto. As decisões D05, D06 e D-P01, tomadas só pelo Leonardo, voltaram a ser perguntas (P04, P05 e P01), com a resposta dele guardada como voto, esperando o Matheus.

## D27 · Fila de votação em ordem de funil (2026-11-28)

Solução só entra na fila "Esperando vocês" depois que um problema dela é aprovado pelos dois. A fila mostra um item por vez, com contexto, e dá para abrir a lista inteira e pular para qualquer item.

## D28 · Prompt do estudo visível e editável (2026-11-28)

"Estudar" abre o briefing completo que vai para o orquestrador: pedido, regras, decisões e perguntas abertas, rubrica de Benchmarks e contexto do produto. A pessoa acrescenta o que quiser antes de enviar, e o prompt final fica gravado no pedido.

## D29 · Decisões herdadas do estudo de 24/11 (28/11)
As 104 decisões que o estudo de 24/11 já dava como tomadas aparecem em Decisões como "herdadas, a confirmar", agrupadas por área, numa lista compacta. Cada uma vale como decisão do projeto só quando Leonardo e Matheus votam Manter; Rever pede o que mudar. Ficam na coleção `herdadas`, e o voto em `aprovacoes/<uid>/itens/her--<id>`. Detalhe de falha de segurança do LL não entra.

## D30 · Tags em problemas, soluções e decisões (28/11)
Oito tags, escolhidas pelo Leonardo: Regra de negócio, Arquitetura, Admin, UX - Cliente, Operação, Integrações, Dados e métricas, Segurança e LGPD. Um item pode ter várias. Ficam num documento só, `config/tags` (`lista` e `itens.<colecao>.<id>`), para não gravar centenas de documentos. Cada tela tem filtro por tag, e o lápis ao lado das tags edita (registrado em Mudanças). O filtro zera ao trocar de tela.

## D31 · "Solução" no lugar de "capacidade"; Soluções por problema aprovado (28/11)
A tela não usa mais "capacidade" para o item do produto (a coleção continua `capacidades`; "capacidade efetiva" do time segue sendo outra coisa). Soluções mostra primeiro os problemas aprovados pelos dois, cada um com as suas soluções, o voto e "Propor solução". Os problemas ainda em votação ficam recolhidos, porque as soluções deles só entram em votação depois.

## D32 · Esperando vocês sem fila; boas práticas em votação (29/11)
Pedido do Leonardo: a tela mostrava um item por vez, numa ordem a seguir. Agora mostra tudo de uma vez, agrupado (perguntas, problemas, soluções, boas práticas), com filtro por tipo e voto em cada card. O contexto completo abre no próprio card. A regra do funil continua: solução só aparece depois que o problema dela é aprovado. Boas práticas passam a ser votadas como os outros itens (`bp--<id>`), e o estado delas vem dos votos.

## D33 · Estrutura pronta para o Azure DevOps, sem criar nada lá (30/11)
O que for refinado no painel precisa estar estruturado para, quando o Leonardo pedir, o Claude dele ler o banco e criar os itens no Azure DevOps pelo MCP. O painel nunca cria nada no Azure sozinho (custo de token); aqui é só refino. Mapeamento aprovado pelo Leonardo:
- Iniciativa: Rock Mall (uma só).
- Épico: módulo da solução (`capacidades.modulo`). Cada solução tem um módulo, então o pai é único.
- Feature: solução aprovada pelos dois. Problema, esforço, dependências e mercado vão na descrição; a fase vira tag (MVP, Fase 2...) e iteração.
- História: camada nova de refino dentro da solução, com título, critério de aceite e, quando mexer em tela, botão, banner, busca, listagem, carrinho ou checkout, os eventos do tagbook GA4 (evento, id_da_tag, parâmetros, página). Segue a aprovação dupla.
- Task: fica com o time na planning, fora do painel.
- Cada nível guarda um campo para o id do item no Azure, vazio até a criação, para a criação ser incremental e sem duplicar.
Projeto e área: Conecta > Retornai (Leonardo, 30/11). O processo do Conecta tem o tipo Iniciativa (Leonardo, 30/11).

## D34 · Dock do orquestrador mostra só o trabalho atual (30/11)

Pedido do Leonardo: o dock não lista mais pedidos encerrados (feito, erro, cancelado). Cada orquestrador mostra só o pedido em andamento, os agentes abaixo dele e a fila com Cancelar. O histórico de estudos fica na tela Estudos. Publicado na versão 8 do artifact (1796071492-f65e).

## D35 · Terceiro aprovador: Guilherme Florim, papel Design (01/12)

Pedido do Leonardo: o Guilherme Florim (UX) entra como aprovador com o papel **Design**, e a decisão só vale com os três votos (negócio, técnica e design). Antes da mudança só o Leonardo tinha votado (3 votos), então nada aprovado foi reaberto.
- `PAPEIS` ganhou `design`; foto do Guilherme no `AVATAR`; `estado()` já exigia todos os papéis, sem mudança na regra.
- Pergunta aberta vira decisão quando os três escolhem a mesma opção; o aviso diz quem falta ou quem escolheu diferente.
- Em Esperando vocês, o cartão mostra o voto de cada um dos outros dois, e "Você já votou" diz quem falta em cada item.
- Textos "os dois" e "vocês dois" passaram para "os três" e "vocês três".
- Falta: o Leonardo definir o Guilherme como titular de Design (Esperando vocês → Definir papéis) depois que ele abrir o painel.
