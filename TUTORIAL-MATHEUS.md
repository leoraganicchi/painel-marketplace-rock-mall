# Matheus e Guilherme: como entrar no painel e ligar o seu orquestrador

O painel do Rock Mall é **um só**: o link que o Leonardo compartilhou com você. Este repositório não cria outro painel. Ele só traz o código da página e o comando do seu orquestrador, que já aponta para o painel certo.

Painel: https://claude.ai/artifact/JnaFSs8ZRc37mw3p2U7sSD

## 1. Abrir o painel (uma vez)

1. Abra o link acima com a sua conta do claude.ai.
2. Confira que dá para votar: em **Esperando vocês**, os botões Aprovar, Pedir ajuste e Descartar aparecem habilitados. Se aparecer "acesso só de leitura", peça ao Leonardo para trocar o seu acesso para Contributor.
3. Avise o Leonardo para ele pôr você como titular do seu papel (Matheus em **Técnica**, Guilherme em **Design**), em Esperando vocês → Definir papéis. Até isso, seus votos não contam.

## 2. Instalar o orquestrador (uma vez)

1. Clone o repositório e abra o Claude Code dentro da pasta dele:
   ```
   git clone https://github.com/leoraganicchi/painel-marketplace-rock-mall
   cd painel-marketplace-rock-mall
   claude
   ```
2. Diga ao Claude: **"Já tenho o link do painel. Instale só o meu orquestrador."**
   Ele segue a seção "Já tenho o link do painel" do `CLAUDE.md`: confere que você lê o painel, pega o seu id e testa a conexão. Ele **não** publica outro painel.

## 3. Ligar o orquestrador (cada vez que for usar)

1. No painel, abra o botão do canto inferior direito ("Orquestradores"). Em "Para ligar o seu" aparece o comando com o seu id.
2. No Claude Code, na pasta do repositório, rode:
   ```
   /loop /orquestrador-painel <seu id>
   ```
3. No painel, peça estudos em **Estudos** ("Estudar") ou em **Benchmarks**. O seu orquestrador só pega os seus pedidos; o de cada um só pega os dele. Todos podem rodar ao mesmo tempo, e o painel não deixa o mesmo estudo rodar duas vezes.
4. Para parar, aperte Esc no Claude Code. O painel mostra você como desligado depois de 3 minutos sem sinal.

## Regras que valem para você também

- Nada vale como decisão sem os três votos: Leonardo (negócio), Matheus (técnica) e Guilherme (design).
- Tudo o que o seu orquestrador muda no produto aparece em **Mudanças** com o seu nome e "via agente".
- Nada de dado real de cliente, CPF, credencial ou detalhe de falha de segurança do LL no painel.
- Nada é criado no Azure DevOps pelo painel. A estrutura para isso está em `azure/ESTRUTURA-AZURE.md`.
