// Histórias da solução (D33): criar, aparecer na gaveta e só entrar em votação depois da solução aprovada.
//   PAINEL_BANCO=<pasta baixada com ArtifactData> node --test testes/*.test.mjs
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

test("história nasce na solução e só vai a voto com a solução aprovada", { skip: pular, timeout: 60000 }, async () => {
  const saida = join(mkdtempSync(join(tmpdir(), "painel-previa-")), "index.html");
  montarPrevia(BANCO, saida);
  const nav = await abrir();
  try {
    await nav.ir(`${pathToFileURL(saida)}#solucoes`);
    await nav.ate(`document.querySelector(".sol-prob") || document.querySelector(".passos-sol")`);
    const cap = await nav.js(`caps()[0].id`);

    // A gaveta da solução mostra a seção de histórias e o botão para criar.
    await nav.js(`abrirCap(${JSON.stringify(cap)})`);
    await nav.ate(`document.querySelector("[data-nova-hist]")`);
    await nav.js(`document.querySelector("[data-nova-hist]").click()`);
    await nav.ate(`document.querySelector("#form-hist")`);
    await nav.js(`
      document.querySelector("#hist-titulo").value = "Ver preço no card";
      document.querySelector("#hist-desc").value = "Como cliente, quero ver o preço no card, para decidir sem abrir o produto.";
      document.querySelector("#hist-crit").value = "Card mostra preço final\\nCard mostra o seller";
      document.querySelector("#hist-tela").checked = true;
      document.querySelector("#hist-tag").value = "view_item_list | tag_x | item_id, item_list_name | listagem";
      document.querySelector("#form-hist").requestSubmit();`);
    await nav.ate(`lista("historias").length === 1 && document.querySelector(".hist")`);
    const h = await nav.js(`lista("historias")[0]`);
    assert.equal(h.solucao, cap);
    assert.deepEqual(h.criterios, ["Card mostra preço final", "Card mostra o seller"]);
    assert.equal(h.tagueamento[0].evento, "view_item_list");
    assert.equal(h.azureId, null, "nada é criado no Azure");

    // Sem a solução aprovada, a história não entra em votação.
    const aprovada = await nav.js(`estado("cap", ${JSON.stringify(cap)}) === "aprovada"`);
    const naFila = await nav.js(`pendentesDe(S.eu).some((x) => x.tipo === "his")`);
    assert.equal(naFila, aprovada);

    // A criação ficou registrada em Mudanças.
    const escritas = await nav.js(`__ESCRITAS.map((x) => x.p)`);
    assert.ok(escritas.some((p) => p.startsWith("historias/")));
    assert.ok(escritas.some((p) => p.startsWith("mudancas/")));
    assert.ok(MAT);
    assert.deepEqual(nav.erros, []);
  } finally { nav.fechar(); }
});
