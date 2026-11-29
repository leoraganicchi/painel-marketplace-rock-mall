// node --test testes/*.test.mjs   (sem dependências)
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ARQUIVOS, lerTudo } from "../painel/server.mjs";

test("todos os arquivos de dados existem e são JSON válido", () => {
  const { dados } = lerTudo();
  for (const nome of ARQUIVOS) assert.ok(dados[nome], `dados/${nome}.json ausente`);
});

test("referências entre arquivos fecham", () => {
  const { dados } = lerTudo();
  const caps = new Set(dados.capacidades.itens.map((c) => c.id));
  const probs = new Set(dados.problemas.itens.map((p) => p.id));
  const fases = new Set(dados.roadmap.fases.map((f) => f.id));
  const refs = new Set(dados.referencias.itens.map((r) => r.id));
  assert.equal(caps.size, dados.capacidades.itens.length, "id de capacidade repetido");
  for (const c of dados.capacidades.itens) {
    for (const d of c.depende) assert.ok(caps.has(d), `${c.id} depende de ${d}, que não existe`);
    for (const p of c.problemas) assert.ok(probs.has(p), `${c.id} cita problema ${p}, que não existe`);
    for (const r of c.refs) assert.ok(refs.has(r), `${c.id} cita referência ${r}, que não existe`);
    if (c.recomendacao.fase) assert.ok(fases.has(c.recomendacao.fase), `${c.id} recomenda fase ${c.recomendacao.fase}, que não existe`);
    assert.ok(c.esforco.min <= c.esforco.max, `${c.id}: esforço mínimo maior que o máximo`);
  }
  for (const [cap, fase] of Object.entries(dados.roadmap.alocacao)) {
    assert.ok(caps.has(cap), `alocação de ${cap}, que não existe`);
    assert.ok(fases.has(fase), `${cap} alocado em ${fase}, que não existe`);
  }
  for (const p of dados.pendencias.itens) for (const t of p.trava) assert.ok(caps.has(t), `pendência ${p.id} trava ${t}, que não existe`);
});

test("servidor grava com versão e recusa versão velha", async () => {
  const { criarServidor } = await import("../painel/server.mjs");
  const srv = criarServidor().listen(0, "127.0.0.1");
  await new Promise((r) => srv.once("listening", r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  try {
    const { dados, versoes } = await (await fetch(`${base}/api/dados`)).json();
    const ok = await fetch(`${base}/api/dados/estudos`, { method: "PUT", headers: { "if-match": versoes.estudos }, body: JSON.stringify(dados.estudos) });
    assert.equal(ok.status, 200);
    const velho = await fetch(`${base}/api/dados/estudos`, { method: "PUT", headers: { "if-match": '"versao-velha"' }, body: JSON.stringify(dados.estudos) });
    assert.equal(velho.status, 409);
    assert.equal((await fetch(`${base}/api/dados/segredo`, { method: "PUT", body: "{}" })).status, 404);
    assert.equal((await fetch(`${base}/../../etc/passwd`)).status, 404);
    assert.equal((await fetch(`${base}/server.mjs`)).status, 404);
    assert.equal((await fetch(`${base}/`)).status, 200);
  } finally { srv.close(); }
});
