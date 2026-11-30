# Painel instalado nesta conta

- Data: 30/11/2026
- Link novo: https://claude.ai/artifact/JnaFSs8ZRc37mw3p2U7sSD
- Id do Leonardo no painel novo: u_FWq3ozyTgU9nJY1s0NcFaQ
- Página publicada com as capabilities de `migracao/capabilities.json` (db com 8 regras, downloads, user com profile, sample).

## Importação

351 documentos em 8 lotes (`node migracao/montar-lotes.mjs`), todos gravados sem erro (cada lote confirmado de forma atômica).

## Conferência (contagem gravada x esperada)

| coleção | gravado | esperado |
|---|---|---|
| capacidades | 60 | 60 |
| herdadas | 104 | 104 |
| problemas | 18 | 18 |
| fluxos | 33 | 33 |
| telas | 20 | 20 |
| pendencias | 14 | 14 |
| estudos | 12 | 12 |
| auditoria | 12 | 12 |
| referencias | 9 | 9 |
| propostas | 5 | 5 |
| config | 4 | 4 |
| alocacao | 2 | 2 |
| mudancas/&lt;id&gt;/itens | 49 | 49 |
| aprovacoes/&lt;id&gt;/itens | 3 | 3 |
| pedidos/&lt;id&gt;/itens | 3 | 3 |
| mudancas, aprovacoes, pedidos | 1 cada | 1 cada |

Releitura no banco depois da importação: `problemas` = 18 e `mudancas/<id>/itens` = 49.

Falta a conferência visual do Leonardo (Visão geral com 18 problemas e 60 soluções, histórico em Mudanças, telas em O Produto).

## Observações

- `config/papeis`: Negócio = Leonardo (id novo); Técnica = vazio. O Matheus ainda não tinha papel no banco antigo, então define-se quando ele abrir o painel novo.
- Arquivos atualizados pelo script com o link e o id novos: `.claude/commands/orquestrador-painel.md`, `HANDOFF.md`, `testes/previa.mjs`.
- `migracao/banco/` mantido como backup do painel antigo.
