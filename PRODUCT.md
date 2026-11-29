# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Leonardo Raganicchi** (PM, squad Shop da Rock Encantech) e **Matheus Gomes** (tech lead / arquitetura). São os únicos usuários por enquanto.
- Situação principal: **ritual de decisão**. Os dois abrem o painel, juntos ou um depois do outro, para aprovar problemas e soluções, mexer no roadmap e revisar o que os agentes mudaram.
- Papéis na aprovação: o Leonardo responde pelo valor de negócio (problema certo, solução certa). O Matheus responde pela viabilidade técnica (dependências, esforço, arquitetura). Os dois votos são necessários.
- Os orquestradores e agentes de cada um (Claude Code via ArtifactData) também leem e gravam no painel, sempre em nome do dono.
- Executivos da Rock e canais (varejistas, bancos, empresas de serviço) não abrem o painel. Eles recebem só o press release exportado.

## Product Purpose
Painel de estratégia do **Rock Mall**: o marketplace 3P, só de sellers, que fica dentro dos superapps dos canais. O piloto é o Encantech Shop no Atlas. O painel transforma estudos (humanos e de agentes) em problemas de negócio, problemas aprovados em soluções, e soluções refinadas em um roadmap datado a partir de 11/01/2027.

Sucesso: ao abrir, cada um sabe em segundos **o que precisa fazer agora** (votos pendentes, problemas sem solução, estudos rodando, mudanças a revisar). E toda decisão tem trilha: quem decidiu, de quê para quê, com qual evidência.

## Positioning
Não é um board de tarefas. É um funil auditável **problema → solução → roadmap**, com aprovação dupla e com agentes de IA como colaboradores rastreados: toda mudança deles vira linha DE → PARA com evidência e estudo de origem.

## Operating Context
- Publicado como artifact claude.ai (`painel/rock-mall.html`, página única), privado e compartilhado com o Matheus como Contributor. Os dados ficam no banco do artifact, um documento por item. `dados/*.json` é só a carga inicial.
- Método Rock Pilot: decisões numeradas com recomendação, uma phase por sessão, "Pronto quando" verificável.
- Os estudos (E01–E08) rodam em orquestradores com até 2 agentes cada e gravam pelo ArtifactData.
- A fonte de partida é o estudo de 24/11/2026 (`contexto/estudo-rock-mall/`). Ele é premissa a auditar, não verdade.

## Capabilities and Constraints
- Áreas atuais: Visão geral, Mudanças, Problemas, Benchmarks, Auditoria, Soluções (capacidades), Roadmap (arrastar entre fases), Decisões, Estudos.
- Toda mudança que afete soluções, roadmap, benchmark ou MVP gera um registro em `mudancas/{self}/itens/<id>`. O autor é garantido pelo caminho.
- Capacidade do time para o roadmap: 1,75 dev efetivo, com 30% de sustentação.
- Termos: **canal** = dono do superapp e do Shop (antes "varejista"); **seller** = lojista vindo do LL; **capacidade** = solução no roadmap; **fase** = MVP, Fase 2, Fase 3...
- Em aberto (decidir com o Leonardo): regra para soluções sem problema (exigir problema ou marcar como "habilitador"); estados do funil e se a solução também exige aprovação dupla; parâmetros do Gantt (sprint, feriados, cenários); número de versões do press release.

## Brand Commitments
- Design system **rock-encantech**: as cores da marca (amarelo #FCED00, roxo #6F63FF, verde #15E874, coral #F4587A), a tipografia Inter e a marca `painel/assets/rock-encantech-mark.png` já estão aplicadas na página e são obrigatórias.
- UI em pt-BR, linguagem direta, sem jargão desnecessário. Código em inglês.

## Evidence on Hand
- 16 problemas, 60 soluções (18 sem problema ligado), decisões, pendências, referências de benchmark e estudos em `dados/*.json`, além do estado vivo no banco do artifact.
- Estudo de 24/11/2026 em `contexto/estudo-rock-mall/`.
- Não há métricas reais de uso, clientes ou receita. Nada pode ser inventado.

## Product Principles
1. **O próximo passo vem primeiro.** Cada tela responde "o que eu faço agora" antes de mostrar inventário.
2. **Toda solução responde a um problema.** O caminho problema → solução → roadmap fica visível na navegação e nos dados.
3. **Nada muda sem trilha.** Humano ou agente, toda mudança tem autor, DE → PARA e evidência.
4. **Aprovação dupla é real.** Negócio (Leonardo) e técnica (Matheus) votam cada um no próprio caminho, e o painel mostra quem falta.
5. **Painel compartilhado, dado seguro.** Nada de dado real de cliente, CPF, credencial ou detalhe de falha de segurança do LL.
