# E02 · Auditoria das decisões do estudo de 24/11

## Resumo

Conferimos as 104 decisões herdadas, uma a uma, contra o texto do estudo de 24/11. Todas aparecem no estudo, e a tabela no fim deste relatório diz onde cada uma está.

O catálogo é útil, mas não dá para usá-lo como verdade:
- **16 decisões estão escritas no catálogo de um jeito diferente do estudo.** Na maioria dos casos, o catálogo trata como fechado algo que o estudo marca como proposta, premissa ou "a confirmar".
- **17 itens não são decisão no estudo**, ou têm uma parte que não é. Em geral são pendência ou proposta.
- **Faltam cerca de 15 decisões** que o estudo dá como tomadas e o catálogo não lista. São detalhes de regra, não mudanças de rumo.
- **20 conflitos entre decisões**: 4 de gravidade alta, 11 média e 5 baixa (texto desatualizado). Os de gravidade alta mudam o que se constrói e viraram as perguntas P07 e P08.

Nada aqui é decisão. As herdadas continuam "a confirmar" até Leonardo e Matheus votarem.

Fonte: `contexto/estudo-rock-mall/estudo-em-texto.txt`, lido por dois agentes (sonnet) em 30/11/2026. A frente A cobriu produto e arquitetura (linhas 1 a 1346). A frente B cobriu estrutura, fluxos, pedido e dinheiro, API e pendências (linhas 1347 a 3338). O orquestrador conferiu as citações por amostra (linhas 469, 471, 1329-1331, 1496-1498, 1601, 2251-2253, 2396-2399, 3249, 3252 e 3259): todas batem.

## Conflitos de gravidade alta (mudam o que se constrói)

1. **Credencial do seller e cotação de frete.** A decisão de 16/11 (cotacao-de-frete-direto-nos-integradores) leva as credenciais dos sellers para o Rock Mall, que cota direto nos integradores. A de 20/11 (seller-cadastrado-no-ll) diz que o Rock Mall não guarda credencial nem fala com o integrador. Nenhuma das duas cita a outra. A Phase 6b e o contrato seguem a de 16/11. Fonte: tecnico/arquitetura.html, linhas 1329-1333; produto/backoffice.html, linhas 469 e 471; tecnico/pendencias.html, linha 3248. **Virou a pergunta P07.**
2. **O seller volta a bancar desconto?** Em 17/11, a decisão desconto-do-seller-so-pelo-de-por tirou do seller o custo de promoção, cupom e frete grátis. Já split-e-livro-do-pedido-de-seller, de 24/11, diz que o seller recebe "menos o desconto que ele banca". Pela regra "vale a mais recente", o texto de 24/11 desfaria o de 17/11. Pode ser que se refira só ao de/por, mas isso não está escrito. Fonte: tecnico/pedido-e-dinheiro.html, linhas 2246-2253. **Virou a pergunta P08.**
3. **Ordem entre resgate de benefício e pagamento.** O resgate exige a reserva confirmada antes de pedir o pagamento do restante. O checkout grava `resgate.reservar` e `pagamento.solicitar` na mesma outbox, sem dizer a ordem. Fonte: tecnico/pendencias.html, linha 3259; tecnico/fluxos.html, F15, linha 1918. É técnico: fica para o Matheus.
4. **Backoffice detalhado sem casa definida.** Alcance, vínculos, papéis e propagar estão desenhados como se o backoffice do Rock Mall estivesse decidido, mas a casa do backoffice segue em aberto e bloqueia a Phase 12. Fonte: produto/backoffice.html, linhas 385-387 e 681; tecnico/pendencias.html, linha 3254. Já é a pendência backoffice-unificado.

## Conflitos de gravidade média

- **CEP fora da área.** A Phase 6 tira a oferta; o motor de frete mostra "frete calculado no checkout" e mantém o item. O índice prevê "regiões atendidas", que o LL não fornece. Fonte: pendencias.html, linha 3249; telas.html, linhas 809-812.
- **Preço por loja, canal ou região** (produto-e-oferta-separados, escopo-vitrine-e-catalogo) contra "só promoção muda preço por canal" e "Shop só de sellers". Fonte: pendencias.html, linha 3250.
- **Pagamento.** O guardrail "Checkout não é nosso" e o contrato checkout-handoff dão o pagamento a outro time; a Phase 9b faz o pagamento no Rock Mall. Fonte: pendencias.html, linhas 3252 e 3278; visao.html, linhas 275-280.
- **Quem renderiza o feed no piloto:** o rock-infinite-feed (código não encontrado) ou a MKPLACE (Phase 8). Fonte: pendencias.html, linha 3256; fluxos.html, F02.
- **Lista fechada de alertas.** O ROADMAP pede alertas fora da lista: conciliação, cancelamento manual, pedido sem entregar e falha de cotação. Fonte: pendencias.html, linha 3257; estrutura.html, linhas 1564-1567.
- **Dado pessoal guardado.** O contrato do perfil do Atlas grava nome, e-mail, telefone e endereço; a régua diz que o e-mail não é guardado. Falta decidir quais campos o Rock Mall guarda, o que afeta LGPD e o schema. Fonte: estrutura.html, linhas 1496-1499.
- **Seller manual.** O contrato de cadastro aceita o tipo manual; seller manual não pode ser aprovado. Fonte: pendencias.html, linha 3260.
- **Deeplink do push.** A régua manda deeplink, mas o superapp não tem rota para a vitrine (rotas-do-push-sem-navigate). Campanhas em circulação quebram na troca. Fonte: pendencias.html, linhas 2946-2950 e 3262.
- **Piloto "ao lado da MKPLACE"** (proposta ao comitê) contra a troca da aba. Fonte: pendencias.html, linha 3263.
- **Mall Data "depois do piloto"** contra a Phase 13 (antes da troca), que entrega funil e exportação ao lake. Fonte: estrutura.html, linha 1601.
- **Frete no arrependimento parcial:** proporcional ou tudo? A mesma decisão diz as duas coisas e aguarda o jurídico. Fonte: pedido-e-dinheiro.html, linhas 2396-2399. Achado do agente, fora da lista de conflitos do estudo.

## Conflitos de gravidade baixa (texto desatualizado)

- O termo "varejista" segue no backoffice e em nomes de decisão depois de 19/11 (agora é canal).
- O guardrail "Rokis e carteira são do Indica Rock" contra o hub de carteiras do LL; a grafia oscila entre Rokis e Rokiz.
- A ponte v1 não tem "voltar", mas a Phase 4 lista essa capacidade.
- meios-de-pagamento-do-shop trata dois meios como pendência; a decisão é do mesmo dia.
- Typesense convive com o "spike Typesense" e com EKS × ECS.

## O catálogo trata como decidido, mas o estudo não fecha

- A lista de papéis do backoffice é proposta; quem cria promoção do lado do canal e quem edita sinônimos estão em aberto (papeis-do-backoffice).
- "Vendável" (produto ativo de loja ativa) é proposta; o contrato do hub ainda é proposta.
- "Bloquear a categoria bloqueia as filhas" é proposta; o que a página de produto mostra para categoria bloqueada não está definido.
- Dois pagamentos no mesmo pedido na Pagar.me v5 e o estorno parcial com split só de um seller são premissas.
- Carrinho abandonado: o valor de N horas não existe, e o limite de 1 a cada 24 h é proposta.
- Rock Ads e campanha própria são proposta, não "decididos para depois".
- O endpoint de cadastro de seller (POST/PATCH /v1/sellers) não existe e o contrato está "a confirmar".
- A "decisão de segurança sobre integrações com o LL" é pendência aberta (detalhes omitidos de propósito).
- Arrependimento e defeito, na regra de frete, aguardam o jurídico.
- O fluxo "pontos recebidos" disparado por acumulo.liberado é inferência da documentação; nenhuma decisão diz isso.

## Divergências entre o catálogo e o estudo

- **Conversão, funil e IA de dados são do time de dados, sobre o lake:** O catálogo diz que Mall Data fica para depois do piloto, mas a Phase 13 (antes da 14, a troca da aba) entrega «funil, exportação ao data lake» e a decisão mall-data-pelo-time-de-dados está na Phase 13 (linhas 1601, 2144). A exportação Parquet entra no piloto; o painel do go/no-go é do time de dados (3152). Ver conflitos.
- **Promoções e cupons criados por Rock e canal; cupons por pedido padrão 1:** Padrão 1, desconto por meio só da Rock e boas-vindas × indicação batem (2007, 2237, 2018). Mas «Quem cria promoções pelo lado do canal» está EM ABERTO (papeis-do-backoffice) em 2011 e 2923; o catálogo dá como decidido que o canal cria. Também «Meio de pagamento» aparece como tipo de promoção e como último passo (2012, 2241).
- **Itens decididos para depois do piloto (Phases 1 a 14):** O catálogo diz que os cinco primeiros 'têm desenho aceito' e que 'nada disso entra no piloto, nem como preparação'. A fonte rotula Painel de saúde, Portal e Mall Data como 'decidido para depois' (linhas 686-688), Testes A/B e Offer Center como 'desenho aceito' (689-690) e só Testes A/B traz 'Nada no piloto, nem preparação' (linha 367). A visao.html (linha 363) chama portal e painel de 'desenho aceito', a backoffice.html (686-687) de 'decidido para depois': rótulo inconsistente na própria fonte.
- **Cada canal tem lista de categorias bloqueadas, valendo em tudo:** Na minha parte só está provado o filtro na busca (adaptador aplica categorias bloqueadas antes do ranking, 1835). «Bloquear a categoria bloqueia as filhas é proposta» (1842) e «o que a página de produto de categoria bloqueada responde não está dito» (3294), contra o catálogo, que diz que some da página de produto. Quem edita a lista está em aberto (1841).
- **Meios de pagamento: cartão, Pix, dois meios e Private Label; pontos antes:** Catálogo dá «uma cobrança com dois pagamentos» como fato; a fonte diz «Premissa a confirmar: a Pagar.me v5 aceita dois pagamentos no mesmo pedido» (2315, 1910). meios-de-pagamento-do-shop ainda trata dois meios como pendência (3282). Private Label tem decisão de barramento, mas pendência aberta sobre liquidação e repasse (3092-3096).
- **Cupom de boas-vindas no primeiro aceite, em Meus Cupons, com push:** Regra bate. O push não tem canal definido: «por onde sai o push (presumivelmente o endpoint novo do Atlas...) não está escrito» (2022, 1689).
- **Cadastro e edição de seller são feitos no backoffice e executados no LL:** O catálogo apresenta POST/PATCH /v1/sellers como decisão fechada. A fonte: contrato é «proposta, a confirmar» e «O endpoint não existe hoje» (1827); F08 está pendente (1815); onboarding-de-conector-por-api trava o «Pronto quando» da 5b, com registro de Matheus Gomes de 23/11 «Marcar como pendente» (3073); corpo e cabeçalhos sem nome (2583); corpo e resposta do PATCH não definidos (2591).
- **Backoffice com dois alcances (plataforma e varejista) e papel por vínculo:** Vínculo por canal, um usuário em vários, papel por vínculo estão decididos (2920-2921). A lista de papéis é «proposta inicial, ainda não aprovada» e as ações que o canal nunca faz estão «em estudo pelo Matheus» (2916, 2922). O catálogo afirma «Só a plataforma cadastra canal e seller, propaga e edita a régua» como regra fechada.
- **Régua transacional de 8 fluxos fixos, editada pela Rock por canal:** A lista de 8 e os canais batem, mas o catálogo omite que 7 dos 8 fluxos não têm evento de origem definido (só «pontos recebidos ≈ acumulo.liberado», por inferência) e que não está dito se os fluxos além do carrinho abandonado exigem opt-in (2055-2062, 2068). O estado F26 é «a confirmar» e o push depende de endpoint novo do Atlas ainda não escrito (3328).
- **Produto, oferta e publicação por canal são coisas separadas:** A fonte separa produto/variante e oferta (seller × variante com preço, estoque e limite por compra) e diz que busca e feed nunca autorizam preço nem estoque. A palavra publicação por canal não aparece nesta parte. «Preço por loja, canal, região e grupo» em produto-e-oferta-separados contradiz preco-por-canal-so-por-promocao (3250). Limite por compra sem origem no LL (3291).
- **Busca em Typesense atrás da porta MotorDeBusca:** Bate em 3 nós ECS, snapshot S3, adaptador de canal antes do ranking. Mas «Quem edita sinônimos e categorias bloqueadas» está em aberto (1841) e a meta de p95 só vem «depois do spike do Typesense» (1574, Phase 7: «Spike Typesense», 1590), logo a escolha do motor ainda passa por spike. Decisões antigas dizem EKS (3282).
- **Eventos de produto seguem o desenho do Atlas e vão ao data lake:** O coletor do Atlas é decisão (tagueamento-igual-ao-atlas) e o Atlas constrói primeiro. «Sem GA4 nem Clarity próprios» não aparece nesta parte. Phase 13 entrega «funil» pelo Rock Mall (1601), em tensão com «funil é do time de dados».
- **Status financeiro separado da etapa de entrega; erro de integrador nunca vira status:** A lista de estados do catálogo inclui 'estorno_solicitado'; a fonte (linha 930) lista 'aguardando_pagamento, pago, recusado, expirado, cancelado, estornado, estorno_parcial', sem estorno_solicitado. 'Chargeback abre tratamento e não regride a etapa' não aparece aqui (só 'tratamento do chargeback não definido', linha 623). Além disso: Bate no essencial, mas a tabela de transição parte de «criado → aguardando_pagamento» (2201): existe um estado criado que a lista do catálogo não traz.
- **Entre produtos da Rock: SQS padrão com outbox e inbox; HTTP só para consulta síncrona:** A fonte diz pg-boss como fila interna e «SQS só na fronteira com LL, pagamento e hub de carteiras» (1399). O módulo de pagamento usa «worker e filas pg-boss próprios» (1416) e também filas SQS rock-mall-para-pagamento (2677): transporte não consistente entre as duas páginas. «SQS local a decidir» (1884).
- **Todo produto vendável vai ao hub rock-mall; o Rock Mall filtra pela curadoria:** «Vendável» (produto ativo de loja ativa) é «proposta, não confirmada no LL» (1799, 3287); o catálogo apresenta como decisão sem a ressalva.
- **Há uma decisão de segurança sobre integrações com o LL:** Na fonte é PENDÊNCIA aberta («Quem decide: não dito»). O que consta «no arquivo» é que o Rock Mall vai exigir OAuth client_credentials por canal e webhook assinado (3040); os achados precisam de dono antes de consumir as APIs. Ver nao_e_decisao.

## Decisões que o estudo dá como tomadas e o catálogo não lista

- A proposta ao comitê é referência, não plano: os prazos dela não valem (visao.html, linhas 129-131).
- Catálogo fixo de variáveis da régua, com validação ao salvar e prévia com dados de exemplo (backoffice.html, linhas 558-562).
- O atendimento pode abrir cancelamento e devolução em nome do cliente (backoffice.html, linha 585).
- Split e frete da loja ficam no admin do LL; a edição de seller no Rock Mall cobre nome, logos e credencial (backoffice.html, linhas 470 e 621).
- A Rock paga os envios da régua (backoffice.html, linha 563; fluxos.html, F26, linha 2063).
- Próximas fases incluem atacarejo, outros ramos, canais fora do Atlas, feed que aprende e Pix parcelado (visao.html, linhas 360-371).
- O que nunca aparece em busca e feed: seller novo, pausado ou manual, categoria bloqueada, produto sem classificação e oferta não publicada (telas.html, linha 765).
- Dimensões normalizadas em inteiros, com origem; um SKU com dimensão padrão ou suspeita não usa a tabela de frete (estrutura.html, linha 1473).
- Livro de endereços com coluna cifrada; o pedido copia o endereço salvo, nunca o do corpo da requisição (estrutura.html, linhas 1489-1491).
- `referencia_externa` guarda a proveniência e evita duplicar na busca diária (estrutura.html, linhas 1459-1461).
- O pagamento usa as contas Pagar.me que o LL já usa (pedido-e-dinheiro.html, linhas 2259-2260).
- Erros de JavaScript da vitrine vão por uma rota própria da API (estrutura.html, linha 1546).
- Várias modalidades de frete; a tabela aprendida é por seller, faixa de CEP, faixa de peso e modalidade (fluxos.html, F10 e F30).
- Vários programas por pedido no acúmulo; no piloto, um programa no resgate (pedido-e-dinheiro.html, linhas 2332-2334).
- O Offer Center aceita o seller como pagador, mas só nas Próximas fases (pedido-e-dinheiro.html, linhas 2254-2255).

## Rubrica de Benchmarks, boas práticas e problemas

- **Rubrica:** o estudo não toca nenhuma referência de benchmark, então nenhuma nota foi gravada. Os agentes sugeriram temas novos (frete e cotação por seller; pagamento, split e conciliação; régua transacional; onboarding e dado pessoal; observabilidade). Ficam como sugestão: só valem para a rubrica quando alguém estudar uma referência sobre eles.
- **Boas práticas:** as sugeridas pelos agentes (teste A × B por canal, varredura de dado pessoal nos logs, livro só de acréscimo, valores congelados no checkout) já são decisões do próprio estudo, não aprendizado com outra plataforma. Não foram gravadas como boa prática.
- **Problemas novos:** nenhum. Os candidatos (rotas do push, chargeback sem dono, segurança das integrações do LL) já estão cobertos pelo estudo de 24/11 como pendência.

## Limites

- A lista vem só do texto do estudo; não conferimos o código nem o repositório `.rock-pilot/`. O estudo diz que, se o HTML divergir, vale o repositório.
- O estudo quase não traz data por decisão; a data só aparece quando a página cita.
- Os agentes marcaram como "achado próprio" alguns conflitos que a seção de conflitos do estudo não lista (frete no arrependimento parcial, Indica Rock × hub de carteiras, SQS × pg-boss no pagamento, Phase 10c sem dependência do backoffice). São leitura dos agentes sobre a fonte.
- A gravidade de cada conflito é julgamento dos agentes, revisado pelo orquestrador.
- Detalhes de falha de segurança do LL foram omitidos de propósito.
- A tabela abaixo tem 106 linhas porque duas decisões aparecem com título levemente diferente nas duas frentes.

## Onde cada decisão aparece

| Decisão | Onde aparece no estudo | Data |
|---|---|---|
| Mercado 1P (e-commerce do varejista) fica fora do escopo agora | produto/visao.html · O que as decisões corrigiram na ideação, linha 122; Próximas fases, linhas 359 e 170 | 2026-11-19 |
| Piloto é o Encantech Shop dentro do Atlas | produto/visao.html · decisões corrigidas, linha 126; A jornada do piloto, linha 187-188 · tecnico/fluxos.html · F01 Decisões e F33, linhas 1718 e 2158 | 2026-11-11 |
| Preço é o do seller; só promoção muda preço por canal | produto/visao.html · O que muda por canal, linha 296; tecnico/arquitetura.html · Produto, oferta e oferta eleita, linha 1289 · tecnico/fluxos.html · F07 Decisões (preco-por-canal-so-por-promocao), linha 1810; pendencias.html · Conflitos, linha 3250 | — |
| Seller não banca promoção, cupom nem frete grátis no piloto | produto/backoffice.html · Promoções e cupons, linhas 525 e 531; visao.html linha 374-375 · tecnico/pedido-e-dinheiro.html · Quem paga cada desconto, linhas 2246-2255; pendencias.html linha 3251 | 2026-11-17 |
| Conversão, funil e IA de dados são do time de dados, sobre o lake | produto/visao.html · Como medimos, linhas 348-349; O que não é, linha 115 · tecnico/fluxos.html · F32, linha 2145; estrutura.html · Mapa das phases, Phase 13, linha 1601; pendencias.html metricas-do-piloto, linha 3152 | — |
| Regra de frete no cancelamento e devolução | produto/telas.html · Cancelamento e devolução, linhas 949 e 967, risco linha 973; backoffice.html · Pedidos e atendimento, linha 588 e 596 · tecnico/pedido-e-dinheiro.html · Estorno por componente, linhas 2395-2399; fluxos.html F19, linhas 1970 e 1972 | — |
| Promoções e cupons criados por Rock e canal; cupons por pedido padrão 1 | produto/backoffice.html · Promoções e cupons, linhas 527-532 · tecnico/fluxos.html · F22, linhas 2007-2012; pedido-e-dinheiro.html linhas 2231 e 2237 | — |
| Programas de benefício com fator de pontos em cascata e liberação configurável | produto/backoffice.html · Configuração por canal, linha 673 e risco 680; visao.html linha 293 · tecnico/pedido-e-dinheiro.html · Acúmulo em três passos, linhas 2341-2350; fluxos.html F21, linhas 1989 e 1998 | — |
| Itens decididos para depois do piloto (Phases 1 a 14) | produto/backoffice.html · O que fica para depois, linhas 686-692; visao.html · Próximas fases, linhas 363-370 · tecnico/estrutura.html linha 1603; fluxos.html F22 linha 2009; pedido-e-dinheiro.html linhas 2254-2255 | 2026-11-24 |
| Quem banca o benefício é acerto financeiro fora do pedido | produto/backoffice.html · Financeiro, linha 617 (complemento) e livro, linha 616 · tecnico/pedido-e-dinheiro.html · Benefícios, linhas 2320-2322; fluxos.html F15, linha 1921 | — |
| Estorno só depois de garantido que o produto não sai, por componente | produto/telas.html · Cancelamento e devolução, linhas 966-971; tecnico/arquitetura.html · Quando algo falha, linha 1343 · tecnico/pedido-e-dinheiro.html · Estorno por componente, linhas 2384-2394; fluxos.html F18/F20, linhas 1953-1958 e 1976-1978 | — |
| Toda promoção registra quem paga: canal, Rock ou divididos em % | produto/backoffice.html · Promoções e cupons, linha 521; Configuração, linhas 674 e 678 · tecnico/pedido-e-dinheiro.html · Quem paga cada desconto, linhas 2244-2245 | — |
| Complemento ao seller por relatório, pago pelo financeiro no piloto | produto/backoffice.html · Financeiro, linha 617, risco 624; visao.html linha 364 · tecnico/pedido-e-dinheiro.html · Complemento ao seller, linhas 2353-2358; fluxos.html F29, linha 2105 | — |
| Nota de serviço da comissão e CBS/IBS ficam fora do Rock Mall e do piloto | produto/backoffice.html · Financeiro, linha 624; visao.html linha 364 · tecnico/pedido-e-dinheiro.html · O que fica fora, linhas 2429-2430; pendencias.html, linhas 3116-3135 | — |
| O Shop vende só produtos de sellers (marketplace 3P) | produto/visao.html · decisões corrigidas, linha 121 | 2026-11-10 |
| Canal é o dono do Shop (varejo, banco, qualquer app); some "varejista" | produto/visao.html · Glossário, linhas 166-167; index.html linhas 35-36; arquitetura.html linhas 1300 e 1306 | 2026-11-19 |
| Sem bandeira: cada marca é um canal | produto/visao.html · decisões corrigidas, linha 123; Glossário, linha 169-170 · tecnico/fluxos.html · F05, linhas 1774 e 1776 | 2026-11-19 |
| Aparece a oferta de menor preço final para o CEP | produto/telas.html · Página de produto, linhas 790 e 812; arquitetura.html · oferta eleita, linhas 1292-1296 · tecnico/fluxos.html · F10, linhas 1848-1854 | — |
| Cada canal tem lista de categorias bloqueadas, valendo em tudo | produto/backoffice.html · Sellers, linhas 443, 446 e 450 · tecnico/fluxos.html · F09, linhas 1835 e 1842; pendencias.html linha 3294 | — |
| Taxonomia própria, independente da árvore do LL | produto/backoffice.html · Catálogo, linhas 497-502 · tecnico/estrutura.html · Catálogo e taxonomia, linha 1474; fluxos.html F06, linha 1790 | — |
| Marca é o fabricante, entidade com nome canônico e apelidos | produto/visao.html · Glossário, linha 173; backoffice.html linha 502 · tecnico/estrutura.html linha 1476 | — |
| Backoffice único, sem admin separado do Rock Mall (parte já decidida) | produto/backoffice.html · intro, linhas 385-387; Alcance, risco linha 419; visao.html · Glossário Custom, linha 180 · tecnico/pendencias.html · Backoffice unificado, linhas 2897-2910 | 2026-11-11 |
| Resumo do Shop só com o banco do Rock Mall, sem conversão | produto/backoffice.html · Resumo do Shop e exportação, linhas 645-651 · tecnico/estrutura.html · Mapa das phases, Phase 12, linha 1600 | — |
| Aceite de termos no primeiro acesso ao Shop de cada canal | produto/telas.html · Onboarding e aceite, linhas 859-866 · tecnico/fluxos.html · F03, linhas 1735-1748 | — |
| Nunca 404 seco: produto sem oferta vira "indisponível" com alternativas | produto/telas.html · Início e feed linha 728 e 733; Página de produto linhas 794-803 | — |
| Troca de produto fica fora do escopo | produto/visao.html · O que não é, linha 116; telas.html linha 965 · tecnico/fluxos.html · F18 e F19 Decisões (troca-fora-do-escopo), linhas 1960, 1968 e 1970 | — |
| Carrinho no servidor, por pessoa e canal, agrupado por seller | produto/telas.html · Carrinho multi-seller, linhas 833-841 · tecnico/fluxos.html · F11, linhas 1860-1869; api.html linhas 2495-2500 | 2026-11-19 |
| Checkout cria grupo de pedido com um pedido por seller e cobra uma vez, com split | produto/visao.html · A jornada, linhas 224-228; telas.html linha 908; arquitetura.html linha 1183 · tecnico/fluxos.html · F12, linhas 1872-1884; pedido-e-dinheiro.html linhas 2189-2193 e 2275-2282 | — |
| Meios de pagamento: cartão, Pix, dois meios e Private Label; pontos antes | produto/telas.html · Pagamento na vitrine, linhas 903-912 · tecnico/fluxos.html · F14, linhas 1900-1910; pedido-e-dinheiro.html · Dois meios, linhas 2304-2315 | — |
| Cliente cancela sozinho até o faturamento; depois, só devolução | produto/telas.html · Cancelamento e devolução, linhas 965-971 · tecnico/fluxos.html · F18, linhas 1951-1958; pedido-e-dinheiro.html linhas 2379-2383 | — |
| No piloto o feed segue com a MKPLACE; o Rock Mall entrega a API de ofertas | produto/visao.html · jornada, linha 198-199; telas.html · Início e feed, linha 736 · tecnico/fluxos.html · F02, linhas 1725-1732; api.html · API de ofertas, linhas 2804-2809; pendencias.html linha 3256 | — |
| Favoritos, avise-me e vistos recentemente entram no piloto; avaliações não | produto/telas.html · Meus cupons e favoritos, linhas 975-976 e 1000; Página de produto, linha 810 · tecnico/fluxos.html · F25, linhas 2037-2044 | — |
| Perfil do Atlas preenche livro de endereços e contato; sem contrato, a pessoa digita | produto/telas.html · Onboarding e aceite, risco, linha 868; arquitetura.html linha 1116 · tecnico/fluxos.html · F03, linha 1741; api.html linhas 2613-2627 | — |
| CEP vem do livro de endereços, depois digitado, nunca um padrão | produto/telas.html · Página de produto, comportamento, linha 808 · tecnico/fluxos.html · F11, linhas 1862 e 1866 | 2026-11-19 |
| Resgate de benefícios orquestrado pelo Rock Mall: reserva, confirma, devolve | produto/telas.html · Pagamento na vitrine, linha 906; arquitetura.html linha 1141 e 1229 · tecnico/fluxos.html · F15, linhas 1913-1926; pedido-e-dinheiro.html linhas 2325-2334 | 2026-11-16 |
| Acúmulo em três passos: provisiona no pago, libera na entrega + N dias, estorna | produto/visao.html · jornada, linha 242; arquitetura.html linhas 1230-1231; backoffice.html linha 673 · tecnico/fluxos.html · F21, linhas 1987-1998; pedido-e-dinheiro.html linhas 2338-2352 | — |
| Ganho calculado pelo Rock Mall: base sem frete, depois dos descontos, fator em cascata | produto/telas.html · Início e feed, linha 730; arquitetura.html/visao.html linha 1140 · tecnico/pedido-e-dinheiro.html linhas 2347-2350; fluxos.html F21, linha 1989 | — |
| Cupom de boas-vindas no primeiro aceite, em Meus Cupons, com push | produto/telas.html · Meus cupons e favoritos, linhas 997 e 1005; Onboarding linha 862 · tecnico/fluxos.html · F23, linhas 2015-2022 | — |
| Cupom de indicação validado pelo Indica Rock, só na primeira compra no canal | produto/telas.html · Meus cupons e favoritos, linhas 998 e 1002; arquitetura.html linha 1129 e 1338 · tecnico/fluxos.html · F24, linhas 2025-2034; api.html linhas 2774-2781 | — |
| Carrinho abandonado vira ação da régua, só para dono identificado e com opt-in | produto/telas.html · Carrinho, comportamento, linha 840 e risco 843; backoffice.html linha 556 · tecnico/fluxos.html · F27, linhas 2071-2082 | 2026-11-24 |
| Lista de sellers por canal começa vazia e só a Rock mexe | produto/backoffice.html · Sellers, linhas 439-441; visao.html linha 289 · tecnico/fluxos.html · F08, linhas 1816-1824, e F05 linha 1774 | 2026-11-20 |
| Seller com conector manual fica fora do piloto | produto/backoffice.html · Sellers, linha 442; Cadastro, linha 479; telas.html linha 593 · tecnico/fluxos.html · F08 lacuna, linha 1829; api.html linhas 2586-2587 | — |
| Cadastro e edição de seller são feitos no backoffice e executados no LL | produto/backoffice.html · Cadastro e edição de seller, linhas 468-478 · tecnico/fluxos.html · F08, linhas 1816-1829; api.html · Saídas ao LL, linhas 2563-2591 | 2026-11-20 |
| Primeira árvore parte da taxonomia de produtos do Google em pt-BR | produto/backoffice.html · Catálogo, linha 500 · tecnico/estrutura.html · Catálogo e taxonomia, linha 1475 | — |
| Propagar configuração: CLI copiar na Phase 3, tela no backoffice na Phase 12 | produto/backoffice.html · Configuração por canal e propagar, linhas 665-669, 677 e 681 · tecnico/estrutura.html · Configuração por canal, linhas 1506-1509 | — |
| Backoffice com dois alcances (plataforma e varejista) e papel por vínculo | produto/backoffice.html · Alcance, papéis e vínculos, linhas 409-417 · tecnico/pendencias.html · Papéis do backoffice, linhas 2913-2925; fluxos.html F05, linha 1776 | 2026-11-16 |
| Todo relatório e fila exporta CSV, com trilha de cada exportação | produto/backoffice.html · Resumo do Shop e exportação, linhas 647-650; intro linha 391-392 | — |
| Termos por canal, escritos pelo jurídico da Rock e versionados | produto/telas.html · Onboarding, linha 860-861; backoffice.html linha 671 · tecnico/fluxos.html · F03, linhas 1743-1747 | — |
| Erro vira alerta no Teams do time de infra, com plantão semanal | produto/visao.html · Regras que não se negociam, linha 266; arquitetura.html · DLQ e alerta, linhas 1249-1251 · tecnico/estrutura.html · Observabilidade e alertas, linhas 1548-1567; fluxos.html F31, linha 2131 | — |
| Monitor sintético anônimo percorre feed, produto e carrinho em produção, sem comprar | produto/visao.html · Como medimos, linha 353-354 · tecnico/estrutura.html linhas 1560-1563 | — |
| Atendimento é pela SmartNX; sem central própria | produto/visao.html · O que não é, linha 114; Para quem, linha 148-150; backoffice.html linhas 583 e 592 · tecnico/fluxos.html · F28, linhas 2085-2095; api.html linhas 2782-2801 | — |
| Campanha promocional fica no CRM no piloto | produto/visao.html · O que não é, linha 116-117; backoffice.html linha 559 | — |
| Troca da MKPLACE é negociada app por app, com volta imediata | produto/visao.html · O que não é, linha 113; jornada, linhas 252-254; Paridade, linhas 299-321 · tecnico/fluxos.html · F33, linhas 2150-2161 | — |
| Devolução é conduzida pelo atendimento da Rock; logística reversa fora do sistema | produto/telas.html · Cancelamento e devolução, linhas 963 e 970; backoffice.html linha 587 · tecnico/fluxos.html · F19, linhas 1965-1968 | — |
| Régua transacional de 8 fluxos fixos, editada pela Rock por canal | produto/backoffice.html · Régua transacional, linhas 554-563; telas.html · E-mails, linhas 1040-1047 · tecnico/fluxos.html · F26, linhas 2048-2068 | 2026-11-24 |
| Uma branch e um PR por phase, cobertura mínima de 95% e validação antes de avançar | index.html linhas 29-34 (só menciona phases e .rock-pilot/) · tecnico/estrutura.html · Qualidade e entrega, linhas 1513-1527 | — |
| Ações sensíveis exigem aprovação humana | produto/visao.html · Glossário LL, linha 177; backoffice.html linha 478 · tecnico/estrutura.html · Infra, linhas 1537-1540 | — |
| Trabalho em phases pelo Rock Pilot, com decisões e pendências em .rock-pilot/ | index.html linhas 29-31 e 34 · tecnico/estrutura.html linhas 1515-1522; pendencias.html linhas 3265 e 3605-3606 | — |
| Canal criado por CLI (Phase 3) e depois pelo backoffice, só pela Rock | produto/backoffice.html · Alcance, linha 410; arquitetura.html linha 1122 · tecnico/fluxos.html · F05, linhas 1768-1779 | — |
| Conector sem cancelamento vira tarefa manual do atendimento, prazo de 2 dias úteis | produto/backoffice.html · Pedidos e atendimento, linhas 579-586; arquitetura.html linha 1343 · tecnico/fluxos.html · F18, linhas 1955 e 1961 | — |
| Conciliação automática com a Pagar.me: webhook, rotina diária e fila de divergências | produto/backoffice.html · Financeiro, linhas 618 e 620 · tecnico/pedido-e-dinheiro.html · Conciliação, linhas 2417-2426; fluxos.html F29, linhas 2099-2110 | — |
| Mudanças no LL são feitas pelo próprio time, com aprovação | produto/visao.html · Glossário LL, linha 177; backoffice.html linha 478 · tecnico/pendencias.html · Hub Rock no LL, linha 2988; pendencias.html linha 3269 | 2026-11-10 |
| Rock Mall faz o próprio pagamento até o time de pagamento assumir | produto/visao.html · decisões corrigidas, linha 124; Conflito, linhas 275-281; arquitetura.html linhas 1144-1147 · tecnico/estrutura.html · Módulos isolados, linhas 1413-1424; pedido-e-dinheiro.html linhas 2257-2262 | 2026-11-16 |
| Pagamento nasce em pacote isolado, pronto para sair | tecnico/arquitetura.html · Módulos isolados, linhas 1313-1318 · tecnico/estrutura.html · Módulos isolados, linhas 1415-1421 e 1379 | 2026-11-16 |
| Catálogo é lido do banco do LL uma vez por dia | tecnico/arquitetura.html · Produto e oferta, linhas 1284-1286; tabela de integrações linha 1119 e substituídos linha 1137 · tecnico/fluxos.html · F06, linhas 1783-1799; estrutura.html linha 1468 | 2026-11-10 |
| Preço e estoque chegam pelo hub rock-mall do LL a cada ~3 min | tecnico/arquitetura.html · SQS ou HTTP, linha 1161; falhas, linha 1342; telas.html linha 771 · tecnico/fluxos.html · F07, linhas 1802-1813; api.html linhas 2532-2561 | 2026-11-11 |
| Produto, oferta e publicação por canal são coisas separadas | tecnico/arquitetura.html · linhas 1281-1283; visao.html linha 260 e 174-176 · tecnico/estrutura.html · Catálogo e taxonomia, linhas 1466-1470; pendencias.html linha 3250 | — |
| SKUs de sellers diferentes se agrupam só por EAN válido na v1 | tecnico/arquitetura.html · linha 1287-1288; visao.html linha 174 · tecnico/estrutura.html linha 1472; fluxos.html F06, linha 1788 | 2026-11-11 |
| Dados de seller, loja e conector continuam no LL; página mostra o nome da loja | produto/telas.html · Página de produto, linha 804; backoffice.html linha 469; arquitetura.html linha 1331 · tecnico/fluxos.html · F30 Em aberto, linha 2122; estrutura.html linhas 1436-1438; api.html linha 2575 | 2026-11-20 |
| Busca em Typesense atrás da porta MotorDeBusca | produto/telas.html · Busca e filtros, linhas 739-740; arquitetura.html linha 1297-1298; backoffice.html linha 503 · tecnico/fluxos.html · F09, linhas 1834-1842; estrutura.html linhas 1534 e 1559 | 2026-11-20 |
| Um só código e build para todos os canais; muda por configuração | produto/visao.html · O que muda por canal, linhas 283-297; telas.html · Início e feed, linhas 727 e 732-733 · tecnico/estrutura.html · Configuração por canal, linhas 1503-1511; fluxos.html F01, linhas 1707-1722 | — |
| Canal é dado, não código | produto/visao.html · Regras que não se negociam, linha 258; arquitetura.html linha 1300-1301 · tecnico/estrutura.html · Configuração por canal, linhas 1501-1502 | — |
| Isolamento por canal com RLS forçada em toda tabela | tecnico/arquitetura.html · Isolamento por canal, linhas 1302-1308 · tecnico/estrutura.html · Dados e RLS, linhas 1451-1456 e 1462 | — |
| Uma célula em pool; tiers Plus e Dedicado só quando alguém pedir | tecnico/arquitetura.html · linhas 1309-1310; visao.html linha 372 · tecnico/estrutura.html linhas 1457-1458 | — |
| Login pelo partner handoff do Atlas, sem token na URL | produto/visao.html · Regras, linha 262; Glossário, linha 183; arquitetura.html linha 1114 · tecnico/fluxos.html · F04, linhas 1751-1765; api.html linhas 2511-2530 | 2026-11-03 |
| Autenticação copia e adapta o código do Indica Rock, isolada em api/src/auth | produto/visao.html · Glossário Indica Rock, linha 181 (referência de código vivo) · tecnico/estrutura.html · Módulos isolados, Autenticação, linhas 1439-1445 | 2026-11-16 |
| Nenhum CPF guardado nem logado; a pessoa é o documentRef do Atlas | produto/visao.html · Regras, linha 265, e exceção linhas 269-274; Glossário linha 184 · tecnico/estrutura.html · Identidade, linhas 1485-1487; api.html linha 2480 | 2026-11-24 |
| Eventos de produto seguem o desenho do Atlas e vão ao data lake | produto/visao.html · Como medimos, linhas 346-347; arquitetura.html linha 1108 e 1133 · tecnico/fluxos.html · F31, linhas 2129 e 2134-2135 | — |
| Status financeiro separado da etapa de entrega; erro de integrador nunca vira status | produto/telas.html · Pedidos e linha do tempo, linhas 930-935; arquitetura.html linha 1176 · tecnico/pedido-e-dinheiro.html · Estado financeiro e etapa, linhas 2197-2212 | 2026-11-13 |
| Motor de promoções em pacote isolado, sem repositório novo | tecnico/arquitetura.html · Módulos isolados, linhas 1319-1323 · tecnico/estrutura.html linhas 1425-1430; pedido-e-dinheiro.html linhas 2223-2242 | 2026-11-17 |
| Todas as carteiras (Rokiz inclusive) só pelo hub de carteiras do LL | produto/visao.html · decisões corrigidas, linha 128; Glossário, linha 182; arquitetura.html linhas 1141 e 1337 · tecnico/pedido-e-dinheiro.html · Benefícios, linhas 2317-2320; api.html linhas 2737-2760; pendencias.html linha 3253 | 2026-11-16 |
| Motor de frete próprio; PDP e carrinho usam estimativa da tabela aprendida | tecnico/arquitetura.html · Frete, linhas 1325-1328; telas.html linha 806 · tecnico/estrutura.html linhas 1431-1438; fluxos.html F10 linha 1847 e F30 linhas 2115-2122 | 2026-11-16 |
| Entre produtos da Rock: SQS padrão com outbox e inbox; HTTP só para consulta síncrona | tecnico/arquitetura.html · Mensageria, linhas 1148-1178 · tecnico/estrutura.html · Stack, linhas 1399-1400; api.html linhas 2673-2679; fluxos.html F12 linha 1884 | 2026-11-19 |
| Dois repositórios desde o início: rock-mall-core-api e rock-mall-vitrine | tecnico/arquitetura.html · Visão de contexto, linhas 1098-1099 · tecnico/estrutura.html · Repositórios, linhas 1372-1378 | 2026-11-06 |
| Stack da casa: Node 22, TypeScript, Fastify, Postgres com pg-boss, React e Vite | tecnico/arquitetura.html · linhas 1099-1100 · tecnico/estrutura.html · Stack, linhas 1397-1402 | 2026-11-06 |
| Esqueleto próprio no padrão do Indica Rock, sem Mercur nem Medusa | produto/visao.html · O que não é, linha 111; decisões corrigidas, linha 129-131; arquitetura.html linha 1100 · tecnico/estrutura.html linhas 1403-1410 | 2026-11-11 |
| Roda em ECS (não EKS) nas contas AWS Rock 360, operado pelo time de infra | tecnico/arquitetura.html · linhas 1073 e 1101-1103 · tecnico/estrutura.html · Infra, linhas 1529-1536 | 2026-11-20 |
| OpenTelemetry desde a Phase 2; logs no CloudWatch até haver backend | tecnico/arquitetura.html · linhas 1103-1104 e 1213-1214 · tecnico/estrutura.html · Observabilidade e alertas, linhas 1542-1547 | — |
| Usar a ponte v1 do Atlas; ações dependentes da ponte só se ela as listar | produto/telas.html · Início e feed, linha 734; arquitetura.html linha 1113 · tecnico/fluxos.html · F01, linhas 1713 e 1719 | 2026-11-04 |
| Todo produto vendável vai ao hub rock-mall; o Rock Mall filtra pela curadoria | produto/backoffice.html · Catálogo, risco, linha 509 · tecnico/fluxos.html · F07, linha 1810; F06 lacuna linha 1799; pendencias.html linha 3287 | — |
| Cotação real por seller no checkout, direto nos integradores, com fallback | tecnico/arquitetura.html · Frete, linhas 1326-1333; falhas, linha 1339; tabela de integrações linha 1134 · tecnico/fluxos.html · F30, linhas 2115-2122; estrutura.html linhas 1432-1438 | 2026-11-16 |
| API de ofertas servidor a servidor para o feed e a Home do Atlas | tecnico/arquitetura.html · integrações, linha 1131 ('lacuna contrato não escrito'); visao.html linha 199 · tecnico/fluxos.html · F02, linhas 1726-1731; api.html linhas 2804-2809 | — |
| Checkout grava tudo numa transação, responde 202 e fala por eventos SQS | tecnico/arquitetura.html · Ciclo de vida, linha 1183; telas.html linha 908 · tecnico/fluxos.html · F12, linhas 1876-1879; api.html linhas 2501-2509 | — |
| Toda escrita é idempotente; estado terminal não volta | tecnico/arquitetura.html · Garantias, linhas 1171-1176; Chaves de negócio, 1221-1231 · tecnico/api.html · Convenções, linha 2476; pedido-e-dinheiro.html linha 2206 | — |
| CPF só em memória, e só na rota de atendimento da SmartNX | produto/visao.html · exceção, linhas 269-274 · tecnico/estrutura.html linha 1487; fluxos.html F28, linha 2091 | 2026-11-24 |
| Estoque reservado no seller quando o grupo aguarda pagamento | tecnico/arquitetura.html · TTL e reconciliação, linhas 1255-1257 e 1263 · tecnico/pedido-e-dinheiro.html · Reserva de estoque, linhas 2214-2221; fluxos.html F13, linhas 1888-1895 | — |
| Pedido de seller ao LL por endpoint novo e filas SQS, não pelo buildOrder | tecnico/arquitetura.html · linhas 1149-1150, 1166-1168 e 1272-1273 · tecnico/api.html · Pedido do seller, linhas 2700-2735; fluxos.html F13, linhas 1888 e 1893 | — |
| Cartão: autoriza, antifraude, só então captura (com estoque reservado) | produto/telas.html · Pagamento na vitrine, linhas 870-871 e 905 · tecnico/fluxos.html · F14, linhas 1900-1901; pedido-e-dinheiro.html linha 2438 | — |
| Private Label por barramento único, com adaptadores DMCard e RPE | tecnico/arquitetura.html · Pagamento, linhas 1317-1318; telas.html linha 912 · tecnico/fluxos.html · F14, linha 1903; pendencias.html · Cartão Private Label, linhas 3091-3101 | — |
| Rastreio por pacote e item, com etapa derivada que só avança | produto/telas.html · Pedidos e linha do tempo, linhas 931-935; arquitetura.html linhas 1244 e 1247 · tecnico/fluxos.html · F17, linhas 1941-1948; api.html linhas 2710-2735 | 2026-11-13 |
| Push via endpoint novo do Atlas e e-mail via ll_emails, com dedup do Rock Mall | produto/backoffice.html · Régua transacional, linhas 563-565; telas.html linhas 1043-1047; arquitetura.html linha 1117 · tecnico/fluxos.html · F26, linhas 2051-2052; api.html linhas 2628-2672 | 2026-11-24 |
| Livro de valores por pedido de seller, em centavos, que só cresce | produto/backoffice.html · Financeiro, linhas 614 e 616 · tecnico/pedido-e-dinheiro.html · Livro de valores, linhas 2283-2302 | — |
| Exportação diária em Parquet ao data lake, sem dado pessoal; time de dados não lê o banco | tecnico/arquitetura.html · integrações, linha 1132 ('Parquet diário', Phase 13, a confirmar) · tecnico/fluxos.html · F32, linhas 2141-2147; api.html linhas 2811-2825 | — |
| Há uma decisão de segurança sobre integrações com o LL | tecnico/pendencias.html · Segurança das integrações do LL, linhas 3028-3045 | — |
| Canal é o dono do Shop (varejo, banco, qualquer app); some varejista | tecnico/estrutura.html · Dados e RLS, linhas 1447-1450; fluxos.html linhas 1700-1703 | 2026-11-19 |
| Nunca 404 seco: produto sem oferta vira indisponível com alternativas | tecnico/fluxos.html · F02, linha 1728; api.html · Convenções, linha 2478; fluxos.html F01, linha 1710 | — |