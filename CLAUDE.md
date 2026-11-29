# Rock Mall · painel de estratégia

Conversa em pt-BR. Código em inglês.

## Para que serve

O **Rock Mall** é o marketplace 3P, só de sellers, que fica dentro dos superapps dos canais (varejistas, bancos e empresas de serviço; canal = dono do superapp e do Shop). A Rock opera cerca de 100 shops; os sellers vêm do LL. O piloto é o Encantech Shop no Atlas, e o Rock Mall substitui a MKPLACE app a app.

O **painel** (`painel/rock-mall.html`, publicado como artifact do claude.ai com banco compartilhado) é onde Leonardo (negócio) e Matheus (técnica) decidem o produto antes de construir:

- funil auditável **problema → solução → roadmap**, com aprovação dupla: nada vale sem os dois votos;
- estudos e benchmarks feitos por agentes, com fonte, que viram propostas;
- Mudanças: toda alteração no produto vira uma linha DE → PARA, com autor e evidência;
- O Produto (contexto): o produto inteiro num documento, pronto para colar numa conversa com IA.

Mais contexto: `PRODUCT.md` (quem usa e como), `HANDOFF.md` (estado do trabalho e próximos passos), `painel/DECISOES-DO-PAINEL.md` (decisões sobre o painel em si).

## Primeira vez nesta conta: instalar o painel

A pessoa vai pedir algo como **"Leia o CLAUDE.md e instale o painel"**. Se `migracao/INSTALADO.md` não existe, o painel ainda não foi criado nesta conta. Siga os passos abaixo, explicando cada um em uma linha.

O painel foi usado em outra conta até 29/11/2026. `migracao/banco/` tem a cópia completa do banco dele (351 documentos): problemas, soluções, votos, Mudanças, estudos, telas, fluxos e decisões herdadas. Nada se perde, mas o id da pessoa muda de uma conta para outra. Por isso o script troca o id antigo pelo novo antes de importar.

1. **Publicar a página.** Carregue o Artifact (`quickstart` antes do primeiro publish da sessão) e publique `painel/rock-mall.html` como artifact **novo** (sem `url`):
   - capabilities: o conteúdo exato de `migracao/capabilities.json`. Ali estão as regras de quem grava onde: cada pessoa só grava os próprios votos, pedidos e Mudanças;
   - título "Rock Mall · painel de estratégia", icon `chart`.
2. **Pegar o id da pessoa.** Peça para ela abrir o link novo, clicar no botão do canto inferior direito ("Orquestradores") e copiar o id que aparece em `/loop /orquestrador-painel u_...`. O painel vai dizer que está vazio; isso é esperado.
3. **Montar os lotes:** `node migracao/montar-lotes.mjs <id> <link novo>` (Node 22 ou mais novo). O script:
   - gera `migracao/lotes/lote-NN.json`;
   - troca o link e o id antigos no comando do orquestrador, no HANDOFF e nos testes.
4. **Importar.** Carregue o ArtifactData (ToolSearch `select:ArtifactData`). Para cada `lote-NN.json`, em ordem, chame `action: "batch"` com `url` = link novo e `writes` = o conteúdo do arquivo. São documentos novos, sem `if_version`. Se um lote falhar, pare e mostre o erro: não pule lotes.
5. **Conferir.** Liste cada coleção e compare com a contagem esperada:

   | coleção | docs | coleção | docs |
   |---|---|---|---|
   | capacidades | 60 | herdadas | 104 |
   | problemas | 18 | fluxos | 33 |
   | telas | 20 | pendencias | 14 |
   | estudos | 12 | auditoria | 12 |
   | referencias | 9 | propostas | 5 |
   | config | 4 | alocacao | 2 |
   | mudancas/&lt;id&gt;/itens | 49 | aprovacoes/&lt;id&gt;/itens | 3 |
   | pedidos/&lt;id&gt;/itens | 3 | mudancas, aprovacoes, pedidos | 1 cada |

   Depois peça para a pessoa recarregar o painel e confirmar:
   - a Visão geral mostra 18 problemas e 60 soluções;
   - Mudanças mostra o histórico;
   - O Produto mostra as telas da vitrine e do backoffice.
6. **Fechar.** Crie `migracao/INSTALADO.md` com a data, o link novo e o resultado da conferência. Atualize o link do painel no HANDOFF, se o script não tiver trocado. Lembre a pessoa de:
   - compartilhar o painel com o Matheus pelo menu Compartilhar, com permissão de edição (só ver não deixa votar);
   - quando o Matheus abrir, definir o papel técnico dele em Esperando vocês → "Definir papéis" (só o dono faz isso);
   - ligar o orquestrador: `/loop /orquestrador-painel <id>`.

Não apague `migracao/banco/`: é o backup do painel antigo.

## Regras do projeto (valem sempre)

- **Decisão só com os dois.** Nenhuma decisão de produto vale se vier de uma pessoa só, de um estudo ou de um agente: só quando Leonardo e Matheus aprovam.
  - Estudos e agentes gravam apenas achados com fonte (notas da rubrica, relatório, resultado).
  - O resto entra como proposta: problema em votação, pergunta em `propostas`, boa prática com status `proposta`.
  - Uma resposta do Leonardo no chat é só o voto dele. Nunca grave em `decisoes`, `alocacao` ou `config/roadmap` por conta própria.
- **Painel só com produto.** Decisões, Mudanças e O Produto mostram só o Rock Mall. Decisão sobre o painel em si (votação, telas, orquestrador) vai para `painel/DECISOES-DO-PAINEL.md` e para o HANDOFF, nunca para o banco.
- **Revisão humana com UX impecável.** A IA cria mais rápido do que humanos revisam. Tudo o que Leonardo ou Matheus precisem validar deve estar muito bem explicado:
  - o que está sendo decidido;
  - o que cada botão faz e o que acontece depois;
  - evidência rotulada, uma ideia por bloco, sem jargão nem id cru.
- **Toda escrita no banco:** ler antes, gravar com `if_version` e registrar uma linha em `mudancas/<id da pessoa>/itens/<id>` com {area[], alvo{colecao,id,titulo}, campo, de, para, evidencia, executor:"agente", agente{modelo,estudo}, por, em}. Agentes gravam no caminho da pessoa dona do orquestrador.
- **Estudo serve para aprender, não para adotar.** O Rock Mall é construído pela Rock. Benchmark de Medusa, Mercur, Saleor etc. vira boa prática, nunca "usar a plataforma".
- **Nunca no painel:** dado real de cliente, CPF, credencial ou detalhe de falha de segurança do LL.
- **Método Rock Pilot:** decisões numeradas com recomendação ("1 ok, 2 não"), uma phase por sessão, "Pronto quando" verificável. Orquestração com até 2 agentes; modelo pelo risco (haiku mecânico, sonnet padrão, opus quando o erro é caro). Nada de commit, push ou PR sem a pessoa pedir.
- **Republicar o painel:** ler a versão no ar inteira antes (a ferramenta exige) e publicar com o mesmo `url`, sem passar capabilities, para manter as regras.

## Testes

`PAINEL_BANCO=<pasta baixada com ArtifactData> node --test testes/*.test.mjs` (precisa do Google Chrome instalado). Use `migracao/lotes/docs` como pasta depois de montar os lotes. `node --test testes/` não funciona no Node 24.
