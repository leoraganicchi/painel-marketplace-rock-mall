# Do painel para o Azure DevOps (D33)

O painel **não cria nada no Azure**. Ele só deixa o refino estruturado. Quando o Leonardo pedir ("cria no Azure o que está aprovado no painel do Rock Mall"), o Claude dele lê o banco do painel com o ArtifactData e cria os itens pelo MCP do Azure DevOps.

Painel: https://claude.ai/artifact/JnaFSs8ZRc37mw3p2U7sSD

## Onde criar

- Organização: rockencantech
- Projeto: **Conecta**
- Time e área: **Retornai** (Conecta > Retornai), confirmado pelo Leonardo em 30/11/2026. O time existe no projeto (conferido pelo MCP em 30/11).
- Ainda a confirmar: o nome dos tipos no processo do Conecta (se existe "Iniciativa" ou se o topo tem outro nome). A busca de itens pelo MCP falhou em 30/11, então isso não foi verificado.

## Mapeamento

| Azure | Vem de (banco do painel) | Pai |
|---|---|---|
| Iniciativa | Rock Mall (uma só) | — |
| Épico | `capacidades.modulo` (um por módulo) | Iniciativa |
| Feature | `capacidades/<id>`, só **aprovada pelos dois** | Épico do módulo |
| User Story | `historias/<id>` com `solucao = <id da capacidade>`, só **aprovada pelos dois** | Feature |
| Task | não sai do painel: o time quebra na planning | User Story |

"Aprovada pelos dois" = o voto de negócio e o de técnica em `aprovacoes/<uid>/itens/<tipo>--<id>` estão em `aprovar` e valem para o texto atual. O painel calcula isso na função `estado(tipo, id)`; quem lê o banco direto precisa repetir a regra (os dois votos `aprovar` com `marca` igual à marca do texto atual). Em caso de dúvida, use o .md de O Produto (contexto), que já traz o estado de cada história.

## Campos

**Feature** (`capacidades/<id>`)
- Título: `titulo`
- Descrição: `descricao`, mais "Resolve/Habilita" (títulos de `problemas`), "Como o mercado resolve" (`mercado`), "No nosso contexto" (`contexto`) e as dependências (`depende`)
- Esforço: `esforco.min`–`esforco.max` semanas-dev (estimativa, sem IA)
- Tags: fase (`alocacao/<id>.fase`: MVP, Fase 2…) e as tags de `config/tags`
- Iteração: a do cronograma do Roadmap, se o projeto usar
- Depois de criar: gravar o id em `capacidades/<id>.azureId` (com `if_version`) e uma linha em Mudanças

**User Story** (`historias/<id>`)
- Título: `titulo`
- Descrição: `descricao` (como, quero, para)
- Critérios de aceite: `criterios[]`
- Tagueamento: se `tocaTela`, os eventos de `tagueamento[]` (`evento`, `id_da_tag`, `parametros`, `pagina`), conferidos com `7-referencias/tagueamento/tagbook-ga4-2026-10.md` do claude-cowork do Leonardo
- Depois de criar: gravar `historias/<id>.azureId`

**Épicos e Iniciativa**: guardar os ids em `config/azure` = `{iniciativa: {titulo: "Rock Mall", azureId}, epicos: {"<módulo>": azureId}}`. O documento ainda não existe; é criado na primeira vez.

## Regras da criação

1. Só o que está aprovado pelos dois. Rascunho, ajuste pedido e descartado ficam de fora.
2. Incremental: crie só o que tem `azureId` vazio. Nunca duplique.
3. Mostre ao Leonardo a lista do que vai ser criado antes de criar.
4. Antes da primeira vez, confira os tipos de item do processo do Conecta (se existe "Iniciativa") e confirme com o Leonardo. Projeto e área já estão definidos: Conecta > Retornai.
5. Toda escrita de volta no painel: ler antes, gravar com `if_version`, linha em `mudancas/<uid>/itens`.
