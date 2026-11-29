// Monta os lotes para importar o banco do painel antigo num painel novo, de outra conta.
//
//   node migracao/montar-lotes.mjs <novo-uid> <nova-url>
//
// <novo-uid>: o id da pessoa no painel novo ("u_" + 22 caracteres). Aparece no dock "Orquestradores",
//             em "Para ligar o seu", depois de publicar a página.
// <nova-url>: o link do painel novo (https://claude.ai/artifact/...).
//
// O que faz:
// 1. Lê migracao/banco/ (cópia do banco antigo, baixada com ArtifactData em 29/11/2026).
// 2. Troca o id antigo pelo novo em todo documento e em todo caminho (votos, Mudanças, papéis, pedidos).
// 3. Grava cada documento em migracao/lotes/docs/<caminho>.json e os lotes em migracao/lotes/lote-NN.json:
//    cada lote é a lista `writes` pronta para ArtifactData action "batch" (até 45 escritas e ~900 KB).
// 4. Troca o link e o id antigos nos arquivos do projeto que os citam (comando do orquestrador, HANDOFF, testes).
// `orquestradores/` fica de fora: é só o sinal de vida do orquestrador antigo.
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ANTIGO_UID = "u_bUP_mZmC0TQgrSIEWiFPDg";
const ANTIGA_URL = "https://claude.ai/artifact/8X5u73m6FwuBoUmjoqVy1Q";
const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = dirname(AQUI);
const BANCO = join(AQUI, "banco"), SAIDA = join(AQUI, "lotes");

const [, , novoUid, novaUrl] = process.argv;
if (!/^u_[A-Za-z0-9_-]{22}$/.test(novoUid ?? "") || !/^https:\/\/claude\.ai\/(code\/)?artifact\//.test(novaUrl ?? "")) {
  console.error("uso: node migracao/montar-lotes.mjs <novo-uid u_...> <nova-url https://claude.ai/artifact/...>");
  process.exit(1);
}

const docs = [];
const andar = (dir) => {
  for (const nome of readdirSync(dir).sort()) {
    const p = join(dir, nome);
    if (statSync(p).isDirectory()) { andar(p); continue; }
    if (!nome.endsWith(".json")) continue;
    const colecao = relative(BANCO, dir).split(sep).join("/");
    if (colecao.startsWith("orquestradores")) continue;
    docs.push({ colecao: colecao.replaceAll(ANTIGO_UID, novoUid), id: nome.slice(0, -5).replaceAll(ANTIGO_UID, novoUid), texto: readFileSync(p, "utf8").replaceAll(ANTIGO_UID, novoUid) });
  }
};
andar(BANCO);
// Documentos-pai (mudancas/<uid>, aprovacoes/<uid>, pedidos/<uid>) primeiro: o painel descobre as pessoas por eles.
docs.sort((a, b) => a.colecao.split("/").length - b.colecao.split("/").length);

rmSync(SAIDA, { recursive: true, force: true });
const lotes = [[]]; let peso = 0;
for (const d of docs) {
  JSON.parse(d.texto); // falha aqui se algum arquivo estiver corrompido
  const arq = join(SAIDA, "docs", ...d.colecao.split("/"), `${d.id}.json`);
  mkdirSync(dirname(arq), { recursive: true });
  writeFileSync(arq, d.texto);
  const t = Buffer.byteLength(d.texto);
  if (lotes.at(-1).length >= 45 || peso + t > 900_000) { lotes.push([]); peso = 0; }
  lotes.at(-1).push({ op: "set", collection: d.colecao, doc_id: d.id, file_path: arq });
  peso += t;
}
lotes.forEach((l, i) => writeFileSync(join(SAIDA, `lote-${String(i + 1).padStart(2, "0")}.json`), JSON.stringify(l, null, 2)));

// Arquivos do projeto que citam o painel antigo.
const trocados = [];
for (const rel of [".claude/commands/orquestrador-painel.md", "HANDOFF.md", "CLAUDE.md", "testes/previa.mjs"]) {
  const p = join(RAIZ, rel); if (!existsSync(p)) continue;
  const antes = readFileSync(p, "utf8");
  const depois = antes.replaceAll(ANTIGA_URL, novaUrl).replaceAll(ANTIGO_UID, novoUid);
  if (depois !== antes) { writeFileSync(p, depois); trocados.push(rel); }
}

console.log(`${docs.length} documentos em ${lotes.length} lotes: ${join(SAIDA, "lote-NN.json")}`);
console.log(`Arquivos do projeto atualizados com o link e o id novos: ${trocados.join(", ") || "nenhum"}`);
