# E04 · REA · Medusa v2

Rodado em 28/11/2026 pelo orquestrador do Leonardo, com 2 agentes sonnet. Pedido: considerar o contexto do Encantech Shop (Rock Encantech).

## Resumo

Aprendizado, não adoção: o Rock Mall é construído pela Rock, e o Medusa entra só como referência. Ele ensina bem canal como escopo de publicação, operação longa em workflow com desfazer, lote com prévia, promoção em regra + campanha e busca alimentada por evento (5 boas práticas, abaixo). Não ensina vitrine editável, curadoria de seller por canal, configuração com herança nem quem paga a promoção: para isso, olhar outras referências.

## Notas por tema

| Tema | Nível | O que o Medusa faz | Fonte |
|---|---|---|---|
| Canal e catálogo por canal | parcial | O Sales Channel publica produto por canal, escopa carrinho e pedido e liga a stock location. Preço por canal não aparece na documentação de preço: falta confirmar. | https://docs.medusajs.com/resources/commerce-modules/sales-channel |
| Multi-seller e oferta | parcial | O Medusa puro não tem seller. O Mercur, construído sobre ele, adiciona vendor, painel do seller, comissão, repasse e várias ofertas por produto. Buy box não aparece. | https://github.com/mercurjs/mercur |
| Curadoria e habilitação | a estudar (hipótese) | Publicar produto por canal é nativo. Habilitar seller, categoria e marca por canal não foi confirmado nas docs. | https://docs.medusajs.com/resources/commerce-modules/sales-channel |
| Escopo de configuração | a estudar (hipótese) | Não há modelo pronto de configuração global, por grupo e por canal com herança. Provavelmente seria módulo próprio. | https://docs.medusajs.com/resources/commerce-modules/sales-channel |
| Operação em massa | parcial | Workflows com passos, rollback e execução em segundo plano, jobs agendados e importação CSV com prévia. Ação em massa por filtro ou regra, com relatório, seria construída. | https://docs.medusajs.com/learn/fundamentals/scheduled-jobs |
| Vitrine configurável | não tem | Headless: sem composição de página nem temas. A vitrine depende de um CMS integrado (Contentful, Payload, Sanity, Strapi) e de front próprio. | https://docs.medusajs.com/resources/integrations |
| Pedido por seller | parcial | Pedido com versões, devolução parcial e troca no Medusa. O Mercur divide o carrinho em um pedido por seller (Order Group). Cancelamento e devolução por seller não confirmados. | https://docs.mercurjs.com/platform/order-group/overview.md |
| Busca | parcial | Sem motor embutido: integra Algolia, Meilisearch e Medusa Search. Typesense não está na lista. Filtro por canal e curadoria de resultados seriam construídos. | https://docs.medusajs.com/resources/integrations/guides/meilisearch |
| Promoções | parcial | Promoções com regras, buy-get e campanhas com orçamento e limite, em item, frete ou pedido. Acúmulo e quem paga o desconto (Rock, canal ou seller) não aparecem. | https://docs.medusajs.com/resources/commerce-modules/promotion/concepts |
| Acesso ao admin | a estudar (hipótese) | O módulo User cobre usuários e convites. Papéis, permissão por canal e usuário em vários canais não foram confirmados. | https://docs.medusajs.com/resources/commerce-modules/user |

## O que isso ensina para o Encantech Shop

- **Canal:** Um Sales Channel por canal cobre o 'um Shop por canal'. Preço e estoque por canal precisam de prova de conceito, porque o preço vem do hub do LL a cada 3 minutos.
- **Canal:** O estudo pede isolamento por canal no banco (RLS). O Medusa isola por Sales Channel na aplicação. A decisão de plataforma precisa pesar isso.
- **Multi-seller:** Os sellers do Shop vêm espelhados do LL, não cadastrados. O onboarding de vendor do Mercur entrega pouco aí.
- **Curadoria:** Só a Rock inclui, tira ou pausa seller por canal. Seller e marca por canal seriam construção própria (hipótese).
- **Configuração:** Vigência e 'propagar' entre canais não vêm prontos: lacuna e risco de prazo (hipótese).
- **Pedido:** Um pedido por seller existe no Mercur. Estorno e livro de valores em centavos continuam a construir.
- **Massa:** Tirar seller ou produto de um canal com prévia e relatório seria código nosso sobre workflows.
- **Vitrine:** Composição de página sem deploy exige CMS ou módulo próprio. Pesa no prazo do piloto no Atlas.
- **Busca:** A regra de canal e a curadoria seriam nossas. Typesense, a escolha do estudo, precisaria de ponte própria.
- **Promoções:** Divisão de quem paga e acúmulo precisam de prova de conceito antes de fechar.
- **Acesso:** Usuário com vários vínculos canal + papel é o requisito mais arriscado e menos confirmado: precisa de spike.

## Boas práticas para o Rock Mall

O REA serve para aprender como fazer, não para adotar o Medusa. O que vale levar:

- **Canal como escopo de publicação: o produto é publicado por canal, e carrinho e pedido já nascem presos ao canal.** Reforça produto-oferta-publicação; no Rock Mall o canal também precisa ser fronteira de acesso e de dados (o estudo pede isolamento no banco). Fonte: docs.medusajs.com/resources/commerce-modules/sales-channel
- **Operação longa como workflow em passos, com compensação (desfazer) se um passo falha, rodando em segundo plano.** Base para ação em massa e para o pedido dividido por seller. Fonte: docs.medusajs.com/learn/fundamentals/scheduled-jobs
- **Importação e mudança em lote mostram antes quantos itens serão criados ou alterados, e só então rodam.** Mesmo princípio de bp-massa-assincrona; vale para carga de catálogo do LL. Fonte: docs.medusajs.com/user-guide/products/import
- **Promoção separada em regra (atributo, operador, valor) e campanha (orçamento, limite de uso, período).** Falta nesse modelo quem paga o desconto (Rock, canal ou seller); no Rock Mall isso precisa ser campo da campanha. Fonte: docs.medusajs.com/resources/commerce-modules/promotion/concepts
- **Motor de busca externo, alimentado por evento de mudança no catálogo, em vez de busca no banco.** Alinhado com o Typesense do estudo; filtro por canal e curadoria de resultado ficam na nossa camada. Fonte: docs.medusajs.com/resources/integrations/guides/meilisearch

Os 3 problemas que a primeira versão abriu (lacunas da base, acesso por canal na plataforma, licença do repasse) foram retirados: só valiam para quem fosse usar a plataforma.

## Limites

Leitura por resumos da documentação pública. Ficaram sem confirmação: preço por canal, buy box, suspensão de seller, cancelamento por seller, acúmulo de promoções e RBAC. Uma página buscada trazia instruções embutidas; foram ignoradas.
