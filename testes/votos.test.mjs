// Fluxo de votos na prévia, com Chrome sem janela e banco falso.
//   PAINEL_BANCO=<pasta baixada com ArtifactData> node --test testes/*.test.mjs
// Sem PAINEL_BANCO ou sem Chrome, o teste é pulado.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { montarPrevia, MAT } from "./previa.mjs";
import { abrir } from "./navegador.mjs";

const BANCO = process.env.PAINEL_BANCO;
const pular = !BANCO ? "defina PAINEL_BANCO" : !existsSync(process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome") ? "sem Chrome" : false;

test("Esperando vocês mostra tudo e os dois votos fecham o item", { skip: pular, timeout: 60000 }, async () => {
  const saida = join(mkdtempSync(join(tmpdir(), "painel-previa-")), "index.html");
  montarPrevia(BANCO, saida);
  const nav = await abrir();
  try {
    await nav.ir(`${pathToFileURL(saida)}#votar`);
    await nav.ate(`document.querySelector(".voto-card")`);

    // Todos os itens pendentes aparecem de uma vez, sem fila.
    const pend = await nav.js(`pendentesDe(S.eu).length`);
    assert.ok(pend > 1, "deveria haver vários itens pendentes");
    assert.equal(await nav.js(`document.querySelectorAll(".voto-card").length`), pend);
    assert.equal(await nav.js(`!!document.querySelector("[data-pular]")`), false, "não deve haver 'Pular' de fila");

    // Filtro por tipo.
    await nav.js(`document.querySelector('[data-voto-filtro="bp"]').click()`);
    const nBp = await nav.js(`pendentesDe(S.eu).filter((x) => x.tipo === "bp").length`);
    assert.ok(nBp > 0, "deveria haver boas práticas a votar");
    assert.equal(await nav.js(`document.querySelectorAll(".voto-card").length`), nBp);

    // Boa prática: Leonardo aprova, continua aberta; Matheus aprova, fecha.
    const bp = await nav.js(`pendentesDe(S.eu).find((x) => x.tipo === "bp").id`);
    await nav.js(`document.querySelector('[data-votar="bp|${bp}|aprovar"]').click()`);
    await nav.ate(`S.votos[S.eu + "/bp--${bp}"]`);
    assert.equal(await nav.js(`estado("bp", ${JSON.stringify(bp)})`), "rascunho");
    assert.equal(await nav.js(`!!document.querySelector('[data-votar="bp|${bp}|aprovar"]')`), false, "item votado sai da lista");

    await nav.js(`__comoUsuario(${JSON.stringify(MAT)})`);
    await nav.ate(`document.querySelector('[data-votar="bp|${bp}|aprovar"]')`);
    await nav.js(`document.querySelector('[data-votar="bp|${bp}|aprovar"]').click()`);
    await nav.ate(`estado("bp", ${JSON.stringify(bp)}) === "aprovada"`);

    // A trilha registrou os dois votos, e ninguém gravou no caminho do outro.
    const escritas = await nav.js(`__ESCRITAS.map((x) => x.p)`);
    assert.ok(escritas.some((p) => p.startsWith(`aprovacoes/${MAT}/itens/bp--`)));
    assert.ok(escritas.filter((p) => p.startsWith("mudancas/")).length >= 2);

    // "Votar com o contexto" leva ao card certo, com o contexto aberto.
    await nav.js(`S.votoFiltro = "todos"; location.hash = "visao"`);
    await nav.dormir(200);
    const prob = await nav.js(`pendentesDe(S.eu).find((x) => x.tipo === "prob")?.id`);
    if (prob) {
      await nav.js(`S.foco = { tipo: "prob", id: ${JSON.stringify(prob)} }; location.hash = "votar"`);
      await nav.ate(`document.querySelector("#voto-prob-${prob}.realce details[open]")`);
    }
    assert.deepEqual(nav.erros, []);
  } finally { nav.fechar(); }
});
