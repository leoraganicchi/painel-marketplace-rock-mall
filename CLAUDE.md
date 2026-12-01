# Rock Mall · painel de estratégia

Conversa em pt-BR. Código em inglês.

## Para que serve

O **Rock Mall** é o marketplace 3P, só de sellers, que fica dentro dos superapps dos canais (varejistas, bancos e empresas de serviço; canal = dono do superapp e do Shop). A Rock opera cerca de 100 shops; os sellers vêm do LL. O piloto é o Encantech Shop no Atlas, e o Rock Mall substitui a MKPLACE app a app.

O **painel** (`painel/rock-mall.html`, publicado como artifact do claude.ai com banco compartilhado) é onde Leonardo (negócio), Matheus (técnica) e Guilherme (design) decidem o produto antes de construir:

- funil auditável **problema → solução → roadmap**, com aprovação tripla: nada vale sem os três votos;
- estudos e benchmarks feitos por agentes, com fonte, que viram propostas;
- Mudanças: toda alteração no produto vira uma linha DE → PARA, com autor e evidência;
- O Produto (contexto): o produto inteiro num documento, pronto para colar numa conversa com IA.

Mais contexto: `PRODUCT.md` (quem usa e como), `HANDOFF.md` (estado do trabalho e próximos passos), `painel/DECISOES-DO-PAINEL.md` (decisões sobre o painel em si), `azure/ESTRUTURA-AZURE.md` (como o refino vira Iniciativa, Épico, Feature e User Story no Azure DevOps, sem o painel criar nada lá).

## Painel no ar

O painel está publicado em **https://claude.ai/artifact/JnaFSs8ZRc37mw3p2U7sSD** (conta do Leonardo, instalado em 30/11/2026, ver `migracao/INSTALADO.md`). É o único painel: **nunca publique outro**. Quem tem acesso usa este link; o repositório só guarda o código e o comando do orquestrador.

## Já tenho o link do painel: instalar só o orquestrador

É o caminho do Matheus, do Guilherme (e de qualquer pessoa com quem o Leonardo compartilhar o painel). A pessoa vai dizer algo como **"Já tenho o link do painel. Instale só o meu orquestrador."** Tutorial para ela: `TUTORIAL-MATHEUS.md` (vale para o Guilherme também). Siga, explicando cada passo em uma linha:

1. **Não publique nada.** Não rode a instalação abaixo nem o `montar-lotes`.
2. **Conferir o acesso.** Carregue o ArtifactData (ToolSearch `select:ArtifactData`) e faça `list` de `config` no link do painel. Se falhar, a pessoa ainda não tem acesso: peça para ela abrir o link e pedir ao Leonardo o acesso de Contributor.
3. **Pegar o id.** Peça para ela abrir o painel, clicar em "Orquestradores" (canto inferior direito) e copiar o id de `/loop /orquestrador-painel u_...`.
4. **Testar.** Peça para ela clicar em "Testar conexão" no mesmo lugar e, em seguida, rode um ciclo do orquestrador com o id dela: `/orquestrador-painel <id>`. O pedido de teste deve ir para "feito".
5. **Ensinar a ligar.** Diga que, para usar, ela roda `/loop /orquestrador-painel <id>` nesta pasta, com o Claude Code aberto, e para com Esc.
6. Se ela for titular de Técnica ou de Design e o painel ainda não mostrar isso, lembre que só o Leonardo define papéis (Esperando vocês → Definir papéis).

## Primeira vez numa conta sem painel: instalar o painel (só o Leonardo)

Use **apenas** se o Leonardo pedir explicitamente para recriar o painel numa conta nova. Se `migracao/INSTALADO.md` existe, o painel já está instalado: pare e use o link acima. Siga os passos abaixo, explicando cada um em uma linha.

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

- **Decisão só com os três.** Nenhuma decisão de produto vale se vier de uma ou duas pessoas, de um estudo ou de um agente: só quando Leonardo (negócio), Matheus (técnica) e Guilherme (design) aprovam (D35 em `painel/DECISOES-DO-PAINEL.md`).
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
