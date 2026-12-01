# E13 · Engenharia reversa · Promoções da MKPLACE

Feito em 30/11/2026 pelo Leonardo, com apoio de agente (Claude opus). Este é o relatório completo. Os nomes das promoções reais e os identificadores internos da MKPLACE foram trocados por descrições genéricas.

## Resumo

Aprendizado, não adoção: a MKPLACE é o fornecedor que o Rock Mall substitui, e o estudo serve para saber o que precisamos ter no lugar dela e o que fazer melhor.

- **O que ela faz bem:** motor de regras completo, cadastro com prévia e checklist, status calculado pelas datas, ações em massa com prévia e o valor abatido gravado em cada item do pedido.
- **O que falta nela:** tela para dizer quem paga o desconto, exclusão de escopo, tipo "pontos" no cadastro e um desfazer que sobreviva ao fechar a página.
- **Para o Rock Mall:** 6 boas práticas propostas, 1 problema novo em votação e 1 pergunta aberta sobre o motor de promoções entrar ou não no MVP.

## O que este estudo mudou no painel

Nada aqui é decisão. Tudo entra para vocês revisarem:

| Onde | O que entrou | O que fazer |
|---|---|---|
| Esperando vocês · Problemas | Problema novo: "Promoções, cashback e cupons em uso precisam continuar na troca da MKPLACE", parecido com "Roadmap e custo dependem da MKPLACE" (60%) | Aprovar, pedir ajuste ou descartar. Se for o mesmo problema, descartar |
| Esperando vocês · Perguntas | P06: o motor de promoções fica na Fase 2 ou um núcleo mínimo entra no MVP? Recomendação: núcleo mínimo no MVP | Cada um responde. Vira decisão só quando os dois escolhem a mesma opção |
| Esperando vocês · Boas práticas | 6 boas práticas de promoções, como proposta | Votar cada uma |
| Benchmarks | Notas da MKPLACE em 7 temas e tema novo "Cashback e pontos" | Conferir as notas e as fontes |
| Mudanças | Uma linha para cada alteração acima, com a fonte | Consultar se quiser o antes e depois |

**Soluções afetadas (sem alteração automática):**

- **Motor de promoções e cupons:** a recomendação atual é Fase 2. A P06 propõe revisar. Se a P06 for aprovada, a solução precisa ser dividida em núcleo (MVP) e restante (Fase 2).
- **Cupom de boas-vindas** (MVP): depende de parte do motor. Hoje está como "cupom simples, sem o motor completo".
- **Pontos e cashback: resgate e acúmulo:** o estudo mostra que, na MKPLACE, o acúmulo é uma promoção do tipo cashback e o crédito cai na carteira quando o pagamento é aprovado.
- **Conciliação:** a boa prática do valor abatido por item no pedido é a base para conciliar o custo de promoção.

---


| Item | Valor |
| --- | --- |
| Módulo | Promoção > Promoções (`https://admin.mkplace.com.br/promotion/campaign`) e Promotion Studio (`/promotion/studio`) |
| Versão do documento | v2 (v1 cruzada com a documentação oficial da MKPLACE) |
| Data da observação | 30/11/2026 |
| Ambiente | Produção, na loja da Rock. A documentação oficial cita um ambiente de homologação (sandbox) para integrações, mas não sabemos se existe um admin de sandbox |
| Autor | Leonardo Raganicchi (PM, Jornada de Compra), com apoio de IA |
| Status | Rascunho para validação com o time da MKPLACE |

**Como este documento foi feito.** Navegação somente leitura no admin, com o usuário do Leonardo. Nada foi salvo, publicado, ativado ou excluído. O formulário de "Nova promoção" foi aberto só para listar campos e opções, e saímos sem salvar.

**Fontes e legenda.** Cada afirmação vem de uma de três fontes:

- **[Tela]**: o que aparece na interface.
- **[API]**: respostas reais da API capturadas na rede do navegador.
- **[Código]**: textos e lógica do front (bundle JavaScript do Nuxt), incluindo as mensagens de erro que o backend devolve e que o front traduz.
- **[Doc]**: documentação oficial da MKPLACE (`https://docs.apps.mkplace.com.br/docs`), consultada em 30/11/2026. As páginas usadas foram "Schema do pedido", "Carteira de pontos", "Programa de pontos (v1)", "Autenticação" e "Login de usuário (OIDC + PKCE)".

O que é dedução nossa aparece marcado como **Premissa**.

**Limite da documentação oficial.** Ela não tem página sobre o módulo de promoções nem sobre o Promotion Studio. As APIs `/backend/promotion/*` também não estão na referência da API. A documentação só mostra a promoção depois de aplicada, dentro do pedido e da carteira de pontos. Por isso ela confirma o modelo de dados e o efeito no pedido, mas não confirma as regras de cadastro.

---

## Atenção: divergências e pontos estranhos encontrados

Antes das conclusões, estes são os pontos em que as fontes não batem ou em que o comportamento parece inconsistente.

1. **"Campanha" na URL x "Promoção" na tela.** A rota é `/promotion/campaign`, mas a tela trata só de promoções. O backend tem um conceito próprio de campanha (`isCampaign`, `isPublicCampaign`, `inviteSellers`, `sellerCampaignShare`), com regras de negócio próprias [Código], mas o Studio não tem nenhum campo para isso [Tela]. Hoje não dá para criar ou editar uma campanha com convite de sellers pela interface.
2. **Dois campos de "pública".** O documento tem `public` (o switch "Pública" do Studio e o filtro "Pública" da listagem) e `isPublicCampaign`. O backend diz que "uma promoção só pode ser pública se for definida como campanha" [Código], mas uma promoção de cupom vigente está com `public: true` e `isCampaign: false` [API]. **Premissa:** a regra do backend vale para `isPublicCampaign`, não para `public`. O significado de negócio de `public` não está claro.
3. **Tipo "Pontos".** Existe o texto `typePoints: "Pontos"` [Código] e a documentação oficial lista `points` entre os tipos de promoção do pedido (`default`, `bonus`, `cashback`, `points`) [Doc]. Mesmo assim, o seletor de tipo do Studio só oferece Padrão, Bônus e Cashback [Tela]. Hoje "pontos" (ex.: programas de pontos por nível) são configurados como Cashback com percentual acima de 100% [API]. O tipo existe no backend, mas não está disponível na tela.
4. **Inclusão e exclusão no escopo.** A API tem `includeScopes` e `scopes[].includes` (incluir ou excluir) [API], mas o Studio não mostra essa opção [Tela]. Pela tela, só dá para incluir.
5. **Recorrência.** A listagem pede o facet `recurrenceTime.frequency` e o backend tem erros de "cupom em uso com recorrência" [Código], mas o Studio não tem campo de recorrência [Tela]. A regra "Opção em recorrência" existe, mas é outra coisa (condição do pedido).
6. **Numeração do Studio.** As seções "Vigência" e "Metadata" aparecem as duas como "7" [Tela]. É bug de rótulo.
7. **Rótulos crus nos filtros.** Os filtros "Escopo" e "Tipo de cupom" mostram valores técnicos (`seller`, `default`) em vez de "Lojista" e "Padrão" [Tela].
8. **Filtro "Frete grátis".** O filtro existe na listagem [Tela], mas não identificamos qual campo ele consulta. Não apareceu no request de facets capturado [API].
9. **"Ativo" x "Vigente".** O Studio mostra o selo "ATIVO" (campo `isActive`) e a listagem mostra o status "Vigente" (calculado por datas). Uma promoção ativa e com data futura aparece como "ATIVO" no Studio e "Agendada" na listagem.
10. **Resumo de uso zerado no índice.** Todas as 8 promoções vigentes têm `usageSummary` zerado no índice de busca, inclusive as que estão no ar desde junho [API]. **Premissa:** ou não houve pedidos com essas promoções, ou o índice não recebe esse dado. Dá para tirar a dúvida pelos pedidos: cada pedido traz o `promotionId` das promoções aplicadas (ver seção 3.4) [Doc].
11. **Documentação oficial sem o módulo.** O admin de promoções e a API `/backend/promotion/*` não aparecem na documentação oficial [Doc]. Tudo o que este documento diz sobre cadastro, validações e endpoints de promoção vem só da tela, da API capturada e do código do front.

---

## 1. Visão de negócio

### 1.1 Para que serve

O módulo cadastra as regras de desconto e de cashback da loja (marketplace). Uma promoção responde a quatro perguntas:

- **Quanto e onde:** o desconto (percentual ou valor fixo) no item, no carrinho ou no frete.
- **Em quê:** o escopo de produtos (coleção, departamento, categoria, subcategoria, marca, SKU ou lojista).
- **Para quem e em que condição:** as regras (cupom, site, grupo de clientes, primeira compra, faixa de CEP, meio de pagamento etc.).
- **Quando e quanto pode ser usado:** vigência, prioridade, acúmulo e limites de uso ou de orçamento.

### 1.2 Tipos de promoção

| Tipo na tela | Valor na API | O que faz | Restrições observadas |
| --- | --- | --- | --- |
| Padrão | `default` | Desconto no preço | Percentual entre 0 e 100% [Código] |
| Bônus | `bonus` | **Premissa:** benefício concedido sem reduzir o preço do carrinho | Não aceita desconto em "Carrinho", só em Item e Frete [Tela][Código] |
| Cashback | `cashback` | Devolve valor ao cliente depois da compra, como saldo na carteira de pontos. O crédito entra quando o pagamento é aprovado [Doc] | Único tipo que aceita percentual acima de 100%. Acima disso, o Studio pede confirmação ("Percentual de cashback muito alto") [Código] |
| Pontos | `points` | Aparece como tipo de promoção no pedido [Doc] | Não está disponível no seletor do Studio [Tela] |

**Como o cashback chega ao cliente** [Doc]:

- O cliente tem uma carteira por moeda do programa (pontos, cashback). A moeda padrão é a que abate valor no checkout.
- O valor em reais da carteira é `activeUnits × pointConversionRate`. A taxa de conversão é configurada pela loja.
- No extrato, o cashback de compra aparece com `origin=purchase`.
- Pontos em carência ficam em `lockedUnits`. Pontos devolvidos depois de gastos ficam em `debtUnits` e são descontados dos próximos créditos.

Ao trocar o tipo de Cashback para outro, o Studio avisa que os descontos já lançados (inclusive as faixas) serão apagados [Código].

### 1.3 Como a loja usa hoje (retrato de 30/11/2026)

Filtro padrão da listagem: Vigente + Agendada. Resultado: 8 promoções [Tela][API].

| Promoção | Tipo | Desconto | Regras | Acumulativa | Prioridade |
| --- | --- | --- | --- | --- | --- |
| Cupom de um seller (4 dias) | Padrão | 25% no item | Cupom (igual) | Não | 0 |
| Pontos por nível, nível 2 (paridade 4:1) | Cashback | 400% no item | Segmentação por site (é) + Grupo de clientes (é) | Sim | 1 |
| Cashback padrão do Shop (5%) | Cashback | 5% no item | Segmentação por site (não é) | Sim | 1 |
| Pontos por nível, nível 1 (paridade 3:1) | Cashback | 300% no item | Segmentação por site (é) | Sim | 1 |
| Cupom de compensação: reativação de cupom (um shop) | Padrão | R$ 99,90 no carrinho | Cupom | Não | n/d |
| Cupom de compensação: estorno de valor (um shop) | Padrão | Fixo no carrinho | Cupom | Não | n/d |
| Teste de pontos | Cashback | n/d | n/d | Não | n/d |
| Teste de cupom com cashback zero | Cashback | n/d | n/d | Não | n/d |

"n/d" significa que não abrimos o detalhe dessa promoção.

**Leituras de negócio (premissas):**

- O cashback padrão do Shop (5%) vale para todos os sites **exceto** os listados na regra (`not_is`). Os sites com programa de pontos têm promoção própria.
- "Paridade 3:1" e "4:1" com 300% e 400% sugerem que o cashback em pontos é configurado como percentual multiplicado pela paridade. A documentação oficial reforça essa leitura: a carteira guarda unidades (pontos) e converte para reais pela `pointConversionRate` da loja [Doc]. **Premissa:** com 300%, uma compra de R$ 100 gera 300 unidades, e o valor em reais depende da taxa de conversão do programa de pontos. Precisa ser confirmado com a MKPLACE e com a squad de Benefícios.
- Cupons de estorno e de reativação usam promoção de valor fixo no carrinho, com limite de 1 uso por cliente. É o mecanismo usado para compensar cliente.

### 1.4 Ciclo de vida e status

O status mostrado na listagem é calculado no momento da consulta, a partir de `isActive`, `startDate` e `endDate` [Código]:

| Status | Regra |
| --- | --- |
| Vigente | `isActive = true` e início ≤ agora e (fim ≥ agora ou sem fim) |
| Agendada | `isActive = true` e início > agora |
| Expirada | `isActive = true` e fim < agora |
| Desativada | `isActive = false` (independentemente das datas) |

Não há status de rascunho salvo. "Rascunho" aparece só no Studio, enquanto a promoção nova ainda não foi salva [Tela].

```
             salvar (Ativa ligada)
 [Rascunho] ───────────────────────► [Agendada] ──(chega o início)──► [Vigente] ──(passa o fim)──► [Expirada]
     │                                   │                               │
     │ salvar (Ativa desligada)          └──────── desligar Ativa ───────┴──────► [Desativada]
     └──────────────────────────────────────────────────────────────────────────► [Desativada]
```

Exclusão: o backend não exclui promoção que já tem pedidos ("Não é possível excluir: esta promoção já tem pedidos que a utilizaram") [Código]. Nesse caso, o caminho é desativar.

---

## 2. Telas e funcionalidades

### 2.1 Listagem de promoções (`/promotion/campaign`)

- **Cabeçalho:** título, contador "# promoções", busca por nome, itens por página (25 por padrão) e botão "Nova promoção" [Tela].
- **Colunas:** seleção, Nome, Tipo de promoção, Desconto em, Acumulativa, Período, Data de criação, Atualização, Status, Pública, Tem limite. Ordenação por Nome, Período, Data de criação e Atualização. A ordem padrão é por atualização, da mais recente para a mais antiga [Tela][API].
- **"Ver histórico":** aparece na coluna "Tem limite" só quando a promoção tem limites ativos (`hasLimits = true`) e leva para `/promotion/usage/{id}` [Tela][Código].
- **Clique na linha:** abre o Studio em modo de edição (`/promotion/studio?id={id}`) [Tela].

**Filtros laterais** [Tela]:

| Filtro | Campo no índice |
| --- | --- |
| Status (Vigente, Agendada, Expirada, Desativada) | `isActive`, `startDate`, `endDate` |
| Frete grátis | Não identificado |
| Tipo de promoção | `type` |
| Pública | `public` |
| Acumulativa | `isAccumulative` |
| Desconto em (Item, Carrinho) | `discounts.placement` |
| Tipo de desconto (Percentual, Valor fixo) | `discounts.type` |
| Escopo | `scopes.type` |
| Regras | `rules.name` |
| Tipo de cupom, Cupom ativo | `coupons.type`, `coupons.isActive` |
| Prioridade (0 a 20), Pedidos usados (0 a 500), Budget disponível (0 a 50.000) | `priority`, `usageSummary.ordersCount`, `usageSummary.budgetAvailable` |
| Data de criação, Início e Fim da vigência | `createdAt`, `startDate`, `endDate` |

**Ações em massa** (ao selecionar promoções) [Código]:

| Ação | Comportamento |
| --- | --- |
| Ativar ou desativar | Liga ou desliga `isActive` |
| Definir prioridade | Mesmo valor para todas. Mínimo 0 |
| Somar à prioridade | Aceita negativo. O resultado nunca fica abaixo de 0 |
| Definir período | Campo em branco não altera a data correspondente |
| Deslocar período | Soma dias e horas às datas existentes. Aceita negativo |
| Remover data de fim | A promoção passa a valer sem término |
| Encerrar agora | O fim passa a ser agora. Promoções que ainda não começaram ficam de fora |

Detalhes das ações em massa [Código]:

- Limite de 200 promoções por seleção.
- Antes de aplicar, o front busca os valores atuais, mostra a prévia (antes e depois) e permite baixar o plano.
- Avisa quando alguma promoção já teve uso em pedidos.
- Avisa quando há colisão de prioridade: "Promoções não acumulativas na mesma prioridade disputam o mesmo item".
- Aplica com 3 requisições em paralelo, com uma nova tentativa depois de 400 ms em erro 5xx.
- Mostra quantas foram aplicadas, quantas falharam, quantas ficaram sem efeito e quantas foram bloqueadas. Permite reenviar as que falharam.
- O "Desfazer" só vale enquanto a página estiver aberta.
- A listagem pode levar alguns segundos para refletir a mudança, porque vem do índice de busca.

### 2.2 Promotion Studio (`/promotion/studio` e `/promotion/studio?id={id}`)

Formulário único com navegação lateral por seção, prévia à direita e um checklist "Prontidão para salvar" [Tela].

**Seção 1. Identidade**

| Campo | Regra |
| --- | --- |
| Nome | Obrigatório, mínimo 2 caracteres [Código]. O backend recusa nome repetido ("Já existe uma promoção com o nome ...") [Código] |
| Descrição | Opcional, até 1.000 caracteres [Código] |
| Tipo | Padrão, Bônus ou Cashback |
| Ativa | Switch (`isActive`) |
| Pública | Switch (`public`) |

**Seção 2. Descontos** (obrigatória, pelo menos um)

| Campo | Opções |
| --- | --- |
| Aplicação | Item, Carrinho, Frete. Bônus não aceita Carrinho |
| Tipo | Porcentagem ou Fixo (R$) |
| Valor | Percentual maior que 0 e até 100 (exceto Cashback) |
| Desconto progressivo | Liga as faixas por gatilho |

Regras dos descontos:

- **Um desconto por aplicação.** Não dá para ter dois descontos de "Item" na mesma promoção ("Aplicação duplicada") [Código].
- **Carrinho:** vale para a sacola inteira. O escopo por produto e os limites por oferta não se aplicam [Código]. O backend recusa limite por oferta quando há desconto de carrinho [Código].

**Desconto progressivo (faixas)** [Tela][Código]:

- **Gatilho:** Valor do carrinho com frete (R$), Valor dos itens (R$), Soma de quantidades, Preço individual do item ou Quantidade individual do item.
- **Cada faixa tem "De", "Até" e valor de desconto.** O "De" precisa ser maior que zero. O "Até" precisa ser maior ou igual ao "De". As faixas não podem se sobrepor. Com gatilho de quantidade, os valores são inteiros.
- **Valor da faixa:** nenhuma faixa pode ter desconto menor que o desconto base.
- **"Dar desconto só quando uma faixa casar":** fora das faixas, a compra fica sem desconto e o valor base não é usado. A opção vale para todos os descontos da promoção.
- **Validações do backend:** só uma faixa pode ficar sem "Até" (faixa aberta) e os valores das faixas não podem se repetir.

**Seção 3. Escopo** [Tela]

- **Tipo de escopo:** Coleções, Departamentos, Categorias, Sub-categorias, Marca, SKUs ou Lojista.
- **Valores:** colados separados por vírgula ou um por linha (aceita colar de planilha), ou escolhidos no botão "Selecionar". O seletor é paginado de 10 em 10 e, para SKUs, tem filtros por departamento, categoria, subcategoria e marca.
- **Troca de tipo de escopo:** apaga os valores já informados, depois de confirmar [Código].
- **Lojista:** o valor gravado é o `sellerId` . A tela mostra o nome e o CNPJ.
- **Sem escopo e sem regra:** o Studio pergunta "Promoção sem regra ou escopo. Deseja continuar mesmo assim?" [Código].

**Seção 4. Canais de venda** [Tela]

- Sem filtro, a promoção vale para todos os canais.
- Com "Filtrar por canal", abre a seleção de canais (`GET /backend/store/salesChannel`). Na loja da Rock, a lista veio vazia [API].

**Seção 5. Regras** [Tela][API]

Cada regra tem nome, operador e um ou mais valores. Não dá para repetir a mesma regra ("Regra duplicada") [Código].

| Regra (tela) | Nome na API | Tipo | Operadores | Entrada |
| --- | --- | --- | --- | --- |
| Métodos de pagamento | `paymentMethods` | array | É, Não é, Pertence a, Não pertence a, Match completo | Lista separada por vírgula |
| UTM | `UTM` | array | idem | Lista |
| Tag de marketing | `marketingTag` | array | idem | Lista |
| Clientes | `customers` | array | idem | Lista |
| SKU | `sku` | array | idem | Lista |
| Vendedores | `seller` | array | idem | Lista |
| Grupo de Vendedores | `sellerGroupId` | array | idem | Lista |
| Canal de vendas | `channelId` | array | idem | Lista |
| Grupo de clientes | `segmentation` | array | idem | Lista |
| Segmentação por site | `siteSegmentation` | array | idem | Seletor de sites da loja |
| Faixa de preço por item | `itemPriceRange` | currency | Igual, É diferente, Maior que, Menor que, Está entre, Não está entre | Valor em R$ |
| Faixa de preço do total do produto | `amountPriceRange` | currency | idem | Valor em R$ |
| Faixa de preço do valor total | `totalPaymentRange` | currency | idem | Valor em R$ |
| Faixa de CEP | `zipCodeRange` | arrayRange | Está entre, Não está entre | De / Até |
| Cupom | `couponId` | string | Igual, É diferente, Começa com, Termina com, Contém | Seletor de cupons ativos |
| Primeira compra | `isFirstBuy` | boolean | É | Sim |
| Aniversário | `isBirthday` | boolean | É | Sim |
| Opção em recorrência | `recurrence` | boolean | É | Sim |

Detalhes das regras:

- **Segmentação por site:** o valor é o slug de segmentação do site no CMS (`configurations.segmentation`, ex.: `nome-do-shop`). Hoje são 153 sites cadastrados [API].
- **Permissão:** quem não tem o escopo `cms/site/read` não consegue editar essa regra. Se a regra tiver sites fora do acesso do usuário, ela fica travada [Código].
- **Cupom:** só aceita cupom ativo. Se o cupom estiver inativo, a tela pede para ativá-lo no cadastro de cupons. O valor gravado é o `_id` do cupom [Código][API].

**Seção 6. Limites de uso** (desligados por padrão; em branco = ilimitado) [Tela][Código]

| Campo | Nome na API | Significado |
| --- | --- | --- |
| Orçamento geral | `limits.generalBudget` | Orçamento total em R$ |
| Usos gerais | `limits.general` | Quantas vezes a promoção pode ser ativada no total |
| Por cliente | `limits.customer` | Quantas vezes cada cliente pode usar |
| Por produto | `limits.offer` | Quantas unidades de um produto podem entrar na promoção |
| Produto por usuário | `limits.customerOffer` | Quantas unidades de um produto cada cliente pode usar |
| Todo o escopo | `limits.isFullScope` | Ligado: o limite de produtos é somado no escopo inteiro. Desligado: vale por produto |

Ao reduzir limites de uma promoção em uso, o backend recusa valores menores que o consumo já registrado ("O novo limite geral não pode ficar abaixo de N") [Código].

**Seção 7. Vigência** [Tela][API]

| Campo | Regra |
| --- | --- |
| Início | Obrigatório |
| Fim | Opcional. Precisa ser posterior ao início |
| Prioridade | Número inteiro, mínimo 0 |
| Acumulativa | Switch (`isAccumulative`) |

- **Fuso horário:** a tela usa horário de Brasília e grava em UTC. Exemplo: 30/11/2026 23:59 vira `2026-12-01T02:59:00.000Z` [API].
- **Prioridade e acúmulo:** promoções não acumulativas na mesma prioridade disputam o mesmo item [Código]. **Premissa:** a de maior prioridade vence e as acumulativas somam. A regra exata de desempate deve ser confirmada com a MKPLACE.

**Seção "7" Metadata** (pares chave e valor livres) [Tela][Código]

O botão "Pré-configuração" oferece chaves com significado no motor e na vitrine:

| Chave | Efeito |
| --- | --- |
| `noStepCatalogue` | A promoção só entra no checkout. Não aparece na vitrine nem no catálogo |
| `minBaseQuantity` | Quantidade mínima de itens do escopo (soma das unidades) para a promoção valer |
| `removeBigger` | Tira o item de maior preço unitário do desconto ("leve 3, o mais caro não entra") |
| `removeSmaller` | Tira o item de menor preço unitário do desconto ("leve 3 pague 2") |
| `title` | Título do cupom na página de cupons |
| `subtitle` | Subtítulo do cupom na página de cupons |
| `productCtaURL` | URL do botão "Ver Produtos" no card do cupom |
| `collectionsSlug` | Liga a promoção a uma collection. Ex.: o "Cashback Padrão Shop 5%" usa `mais-vendidos` [API] |

**Prontidão para salvar e botões**

- O checklist exige nome, pelo menos um desconto e data de início. Também aponta conflito de Bônus com Carrinho e desconto sem faixa quando "só quando uma faixa casar" está ligado [Tela][Código].
- Botões: Salvar, Cancelar e, em edição, Deletar [Tela].

### 2.3 Histórico de uso (`/promotion/usage/{id}`)

- Mostra Budget (usado e disponível), Limites de uso (geral, por cliente, por oferta, por cliente/oferta) e quantidade de pedidos que consumiram a promoção [Tela].
- Tem filtro por tipo (Budget, SKU, Cliente, SKU + Cliente), por referência do cliente e por referência do SKU [Tela].
- Mostra o consumo por pedido e o detalhamento por SKU e por cliente [Código].
- Exemplo: um cupom de compensação tem limite de 1 por cliente e nenhum consumo registrado [Tela].

### 2.4 Cupons (`/promotion/coupon`), dependência direta

- O cupom é um cadastro separado e entra na promoção pela regra `couponId` [API]. Em 30/11/2026 havia 98 cupons [Tela].
- Campos do cupom: nome, tipo (`default`), ativo, limite geral (`usageLimit`), limite por cliente (`customerUsageLimit`), códigos (`codes`), geração randômica (`random`) e `inProcess` [API].
- Os códigos ficam em `/promotion/couponCode` e o uso em `/promotion/codeUsage` [Código].
- Cupom ativo não pode ser excluído. É preciso desativar antes [Código].
- No pedido, o cupom aplicado aparece dentro da promoção como `coupon: { _id, type, code }` [Doc].
- O programa de pontos também emite cupons: a troca de pontos por recompensa gera um código (`prize.couponCode`), em reais ou de frete grátis. A troca depende de um modelo de cupom configurado na loja (o erro `COUPON_TEMPLATE_NOT_FOUND` indica recompensa mal configurada) [Doc]. **Premissa:** esses cupons de recompensa nascem no mesmo cadastro de cupons do admin.

### 2.5 Assistente de IA do admin

- O botão "Abrir assistente" tem ferramentas para listar, criar, ativar ou desativar e excluir promoções e cupons, entre outras [Código].
- A criação pelo assistente aceita só os tipos Padrão e Bônus (não Cashback) e só nome, descrição, datas, acúmulo e descontos simples (sem escopo, regras ou limites) [Código].
- Ponto de atenção para governança: o assistente consegue excluir promoções com o mesmo endpoint do Studio.

---

## 3. Visão técnica

### 3.1 Arquitetura

```
 Navegador (Nuxt 3 / Vue, SPA)
   │
   ├── Login OIDC + PKCE ──► Keycloak  idp.mkplace.com.br  (realm mkplace-admin, client mkplace-console-admin)
   │                          └─► POST /backend/oauth/login/mkplace-admin/token  (troca pelo token da plataforma)
   │                          └─► GET  /backend/oauth/token/getScopes             (permissões do usuário)
   │
   ├── Leitura de listas ──► Typesense  search-admin.main.mkplace.com.br/multi_search
   │                          credenciais em GET /backend/admin-bff/search/credentials
   │                          collections: mkplace-promotion-promotions, mkplace-shopping-sellers,
   │                                       mkplace-shopping-offers, mkplace-catalog-skus
   │
   └── Leitura e escrita ──► API  admin.mkplace.com.br/backend/promotion/*  (serviço de promoções)
                              └─► após salvar, o documento é reindexado no Typesense (campo lastIndexAt)
```

- **Login.** O fluxo Authorization Code + PKCE contra o Keycloak da MKPLACE é o mesmo descrito na documentação oficial para o login de clientes. Cada loja ou integração tem o seu `realm` [Doc]. O admin usa o realm `mkplace-admin` [API].
- **Leitura x escrita.** A listagem lê do índice de busca (Typesense), não do banco. A edição lê e grava direto no serviço de promoções [API].
- **API pública x API do admin.** As APIs públicas documentadas ficam em `api.main.mkplace.com.br` (ex.: `/sellerhub`, `/subscription`) [Doc]. O admin chama `admin.mkplace.com.br/backend/*`, que não está documentado [API]. **Premissa:** `/backend` é um proxy do admin para os mesmos microsserviços.
- **Banco.** **Premissa:** MongoDB, pelos `_id` de 24 caracteres hexadecimais, pelo campo `__v` (Mongoose) e pelos filtros no formato `{"_id":{"$in":[...]}}` e `$regex` [API][Código].

### 3.2 Endpoints

Base: `https://admin.mkplace.com.br/backend`. Autenticação pelo token da sessão.

| Método | Rota | Uso | Fonte |
| --- | --- | --- | --- |
| GET | `/promotion/rules` | Catálogo de regras (nome, rótulo, tipo) | API |
| GET | `/promotion/operators` | Operadores por tipo de regra | API |
| GET | `/promotion/{id}` | Detalhe da promoção | API |
| GET | `/promotion?limit=&page=&filters={json}` | Lista com filtro no formato Mongo | Código |
| POST | `/promotion/create` | Cria promoção (corpo completo, sem `_id`) | Código |
| PUT | `/promotion/{id}` | Atualiza promoção (corpo completo) | Código |
| DELETE | `/promotion/{id}` | Exclui (recusado se houver pedidos) | Código |
| GET | `/promotion/purchaseHistory?promotionId=&type=&customerRef=&skuRef=` | Histórico de uso | Código |
| GET | `/promotion/coupon?limit=&page=&filters=` e `/promotion/coupon/{id}` | Cupons | API e Código |
| PUT / DELETE | `/promotion/coupon/{id}` | Atualiza e exclui cupom | Código |
| GET / DELETE | `/promotion/couponCode`, `/promotion/couponCode/{couponId}?couponCodeId=` | Códigos de cupom | Código |
| DELETE | `/promotion/codeUsage?codeUsageId=` | Remove um uso de código | Código |
| GET | `/store/salesChannel` | Canais de venda | API |
| GET | `/cms/sites?limit=100&page=N` | Sites e slugs de segmentação | API |

Não chamamos nenhum endpoint de escrita. As rotas de escrita vêm do código do front.

### 3.3 Modelo de dados: promoção (banco)

Exemplo real de `GET /promotion/{id}` (cupom de um seller, com identificadores trocados) [API]:

```json
{
  "_id": "<id>",
  "storeId": "<loja>",
  "sellerId": null,
  "channelIds": [],
  "name": "Cupom de seller 25%",
  "type": "default",
  "description": "",
  "startDate": "2026-11-27T13:00:00.000Z",
  "endDate": "2026-12-01T02:59:00.000Z",
  "isActive": true,
  "includeScopes": true,
  "hasLimits": false,
  "remainingUsageGeneral": 0,
  "limits": { "generalBudget": 0, "general": 0, "offer": 0, "customer": 0, "customerOffer": 0, "isFullScope": false },
  "scopes": [ { "_id": "...", "type": "seller", "includes": true, "content": ["<sellerId>"] } ],
  "discounts": [ { "_id": "...", "placement": "item", "type": "percentage", "value": 25, "ranges": [] } ],
  "priority": 0,
  "isAccumulative": false,
  "isCampaign": false,
  "isPublicCampaign": false,
  "inviteSellers": [],
  "rules": [ { "_id": "...", "name": "couponId", "type": "string", "operator": "equals", "values": "<id do cupom>", "isRequired": true } ],
  "public": true,
  "createdAt": "2026-11-27T12:55:11.386Z",
  "updatedAt": "2026-11-27T13:04:17.105Z",
  "__v": 1
}
```

**Dicionário de campos**

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `storeId` | string | Loja dona da promoção |
| `sellerId` | string ou null | Seller dono da promoção. `null` para promoções da loja [Doc] |
| `type` | enum | `default`, `bonus`, `cashback` |
| `isActive` | bool | Liga e desliga |
| `public` | bool | Switch "Pública". Significado de negócio a confirmar |
| `startDate`, `endDate` | ISO UTC | Vigência. `endDate` é opcional |
| `priority` | int ≥ 0 | Ordem de aplicação |
| `isAccumulative` | bool | Soma com outras promoções |
| `discounts[]` | array | `placement` (`item`, `cart`, `freight`), `type` (`percentage`, `fixed`), `value`, `ranges[]` e `rangeTrigger` (quando progressivo) |
| `scopes[]` | array | `type`, `includes` (incluir ou excluir), `content[]` (IDs) |
| `includeScopes` | bool | **Premissa:** chave geral de inclusão ou exclusão do escopo |
| `rules[]` | array | `name`, `type`, `operator`, `values`, `isRequired` |
| `limits` | objeto | Ver seção 2.2, Limites de uso |
| `hasLimits` | bool | Se os limites estão ligados |
| `remainingUsageGeneral` | number | Saldo de usos gerais |
| `channelIds[]` | array | Canais de venda (vazio = todos) |
| `metadata` | objeto | Chave e valor livres (ver Pré-configuração) |
| `isCampaign`, `isPublicCampaign`, `inviteSellers[]` | campanha | Campanha com convite a sellers. Sem interface no Studio |
| `discounts[].sellerCampaignShare` | number | Participação do seller no custo do desconto em campanhas. Obrigatório em todos os descontos quando `isCampaign = true` [Código] |

**Documento no índice** (`mkplace-promotion-promotions`) [API]. Além dos campos acima, o índice traz:

- `id` no lugar de `_id`.
- Datas desdobradas (`ISO`, `timestamp`, dia, mês e ano para a árvore de filtros).
- `coupons[]` com os dados do cupom e totais de códigos.
- `usageSummary`: `ordersCount`, `budgetAvailable`, `budgetTotalUsed`, `historyEntries` e `remainingUsageGeneral`.
- `lastIndexAt`.
- `recurrenceTime.frequency` (só como facet).

### 3.4 Como a promoção aparece no pedido

Esta é a parte do módulo que a documentação oficial cobre ("Schema do pedido") [Doc]. Ela liga o cadastro ao resultado no pedido.

**Nível do pedido: `promotions[]`**

| Campo no pedido | Corresponde no cadastro | Observação |
| --- | --- | --- |
| `type` (`cart`, `item`, `freight`) | `discounts[].placement` | Onde o desconto incidiu |
| `promotionId`, `promotionName` | `_id`, `name` | |
| `promotionType` (`default`, `bonus`, `cashback`, `points`) | `type` | `points` não aparece no Studio |
| `discountType` (`fixed`, `percentage`) | `discounts[].type` | |
| `value` | `discounts[].value` | Desconto configurado: R$ em `fixed`, percentual em `percentage` |
| `valueApplied` | Não existe no cadastro | Quanto foi abatido de fato, em R$ |
| `sellerId` | `sellerId` | `null` para promoção da loja |
| `items[]` | Escopo resolvido | SKUs afetados. Vazio em promoção de pedido |
| `coupon` (`_id`, `type`, `code`) | Regra `couponId` | Presente quando a promoção exige cupom |
| `metadata` | `metadata` | |

**Nível do item e totais**

- `items[].appliedPromotions[]` liga cada SKU às promoções que incidiram nele: `promotionId`, `quantity` e `valueApplied`.
- `items[].priceDiscount` é a soma dos descontos multiplicada pela quantidade. `unitPrice` já vem com desconto e `originalPrice` guarda o preço "De".
- `summary.totalPriceDiscount` soma os descontos dos itens. `summary.totalShippingDiscount` soma os descontos de frete. `summary.ordersDiscount` é o desconto do pedido inteiro (carrinho).
- `summary.points` e `points[]` trazem os pontos ou o cashback do pedido: valor em R$ (`currencyAmount`), quantidade de pontos (`amount`), campanha de origem (`ref`) e carteiras afetadas.
- Cada item tem `storeCommission.details.promotionCommissionPercentage` e `appliedCommissionPromotion`. **Premissa:** é por aí que entra a divisão de custo da promoção com o seller (`sellerCampaignShare` das campanhas). A documentação não explica esses dois campos.

**Leitura de negócio.** Com `valueApplied` e `appliedPromotions`, dá para medir o custo real de cada promoção pelos pedidos, sem depender do `usageSummary` do índice.

### 3.5 Regras de validação do backend

Mensagens que o front traduz [Código]. Elas são a melhor fonte para as regras de negócio do serviço:

| Regra | Mensagem (resumo) |
| --- | --- |
| Descrição até 1.000 caracteres | "A descrição não pode ter mais de 1000 caracteres" |
| Fim depois do início | "A data de fim deve ser posterior à data de início" |
| Nome único na loja | "Já existe uma promoção com o nome ..." |
| Sem escopo, regra ou desconto duplicado | "Escopo / Regra / Desconto duplicado" |
| Regra precisa existir no catálogo | "A regra ... não existe" |
| Cupom precisa existir | "Cupom não encontrado" |
| Cupom com recorrência em uma só promoção | "Este cupom já está sendo usado em outra promoção com recorrência" |
| Desconto de carrinho não combina com limite por oferta | "Promoções com desconto de carrinho não podem limitar por oferta" |
| Faixas: gatilho obrigatório, uma única faixa aberta, sem repetição, sem "Até" menor que "De" | Mensagens `rangeTriggerRequired`, `rangeSingleOpenTo`, `rangeValuesRepeated`, `rangeToLessThanFrom` |
| Limite novo não pode ficar abaixo do já consumido | "O novo saldo de uso é menor que o já consumido..." |
| Não exclui promoção com pedidos | "Não é possível excluir: esta promoção já tem pedidos" |
| Campanha: só lojas criam | "Apenas lojas podem criar campanhas" |
| Campanha: sem desconto de carrinho | "Uma promoção do tipo campanha não pode ter desconto de carrinho" |
| Campanha: convite a sellers só em campanha | "Vendedores só podem ser convidados quando a promoção é uma campanha" |
| Campanha: descontos travados depois do aceite do seller | "Os descontos de uma campanha não podem ser alterados depois que um vendedor aceita a campanha" |

### 3.6 Permissões

- **Leitura:** escopos `promotion/promotion/read` (menu Promoções) e `promotion/coupon/read` (menu Cupons) [Código].
- **Sites:** `cms/site/read` para usar a regra Segmentação por site [Código].
- **Escrita:** não identificamos os escopos de escrita no código carregado. Questão em aberto.

---

## 4. Riscos e pontos de atenção

- **Testes com dados de produção.** Os testes de promoção que vimos acontecem em produção. Ex.: duas promoções de teste estão vigentes [Tela]. A documentação oficial tem um ambiente de homologação (`idp-sandbox.mkplace.com.br`) para integrações [Doc], mas não sabemos se ele inclui um admin de promoções.
- **Desfazer em massa volátil.** O desfazer das ações em massa vale só com a página aberta. Sem baixar o plano, não há rollback [Código].
- **Atraso do índice.** Logo depois de salvar, a listagem pode mostrar o dado antigo [Código]. Isso pode gerar edição duplicada.
- **Cashback acima de 100% é permitido.** É necessário para pontos, mas um erro de digitação (ex.: 50 em vez de 5) passa com uma confirmação só [Código].
- **Exclusão pelo assistente de IA.** O assistente usa o mesmo endpoint de exclusão do Studio, sem passar pela tela [Código].

## 5. Questões em aberto

**Para a MKPLACE (time do módulo)**

1. Qual a regra exata de prioridade e acúmulo? Quem vence quando duas promoções não acumulativas têm a mesma prioridade?
2. O que o campo `public` controla na vitrine? Qual a relação com `isPublicCampaign`?
3. O fluxo de campanha com convite a sellers (`isCampaign`, `inviteSellers`, `sellerCampaignShare`) está em uso? Onde o seller aceita?
4. Por que o Studio não expõe inclusão e exclusão de escopo (`includes`), se a API suporta?
5. Como se configura a recorrência (`recurrenceTime`), se não há campo no Studio?
6. Quais são os valores técnicos de `rangeTrigger` (não aparecem no front)?
7. Qual campo o filtro "Frete grátis" consulta?
8. O que faz o operador "Match completo para trigger da promoção" (`justIt`)?
9. Qual a diferença de comportamento entre os tipos Padrão e Bônus no checkout? A documentação oficial lista os dois tipos no pedido, mas não explica a diferença.
10. Por que o `usageSummary` está zerado no índice para todas as promoções vigentes?
11. Quais escopos de permissão liberam criar, editar e excluir?
12. Como criar uma promoção do tipo `points`? O tipo existe no pedido, mas não aparece no Studio.
13. O que significam `promotionCommissionPercentage` e `appliedCommissionPromotion` na comissão do item? Eles têm relação com o `sellerCampaignShare` das campanhas?
14. Existe admin de promoções no ambiente de homologação (sandbox)?
15. A MKPLACE pretende documentar o módulo de promoções e a API `/backend/promotion` na documentação oficial?

**Para o Tech Lead (Matheus Gomes)**

16. A paridade dos programas de pontos por nível (300% e 400% como cashback) é a forma correta de configurar pontos, ou é um contorno?
17. Faz sentido termos um usuário só de leitura para consultas como esta, sem risco de edição em produção?

**Para o Design (Guilherme Farina) e a GPM (Mariana Pizone)**

18. Vale levar à MKPLACE os ajustes de interface encontrados: numeração duplicada "7", rótulos crus nos filtros e a diferença entre "Ativo" e "Vigente"?

## 6. Premissas assumidas

- O banco é MongoDB, pelo formato de IDs e filtros.
- "Paridade 3:1 / 4:1" com 300% e 400% significa multiplicador de pontos sobre o valor do item.
- `includeScopes` é a chave geral de inclusão ou exclusão do escopo.
- O documento do índice é atualizado de forma assíncrona depois de cada gravação (`lastIndexAt` posterior a `updatedAt`).
- `/backend` do admin é um proxy para os mesmos microsserviços das APIs públicas.
- Os cupons emitidos na troca de pontos nascem no mesmo cadastro de cupons do admin.
- `promotionCommissionPercentage` e `appliedCommissionPromotion` registram a divisão do custo da promoção com o seller.

## 7. Fora do escopo

- Testes de comportamento no checkout (cálculo real do desconto e do cashback).
- Telas de criação e edição de cupom e de códigos.
- Tagueamento GA4: o admin não é coberto pelo tagbook do Shop, então a regra de tagueamento não se aplica a este documento.

## Histórico de alterações

| Versão | Data | Alteração |
| --- | --- | --- |
| v1 | 30/11/2026 | Primeira versão, a partir de navegação somente leitura em produção |
| v2 | 30/11/2026 | Cruzamento com a documentação oficial da MKPLACE: tipo `points`, cashback na carteira, `sellerId` confirmado, nova seção 3.4 (promoção no pedido), ambiente sandbox e novas questões em aberto |
