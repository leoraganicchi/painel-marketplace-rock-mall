// Prévia local do painel com um banco falso, para testar sem mexer no banco real.
//
//   node testes/previa.mjs <pasta-do-banco> <saida.html>
//
// <pasta-do-banco> é uma cópia baixada com ArtifactData (out_dir): <coleção>/<doc>.json,
// e subcoleções como aprovacoes/<uid>/itens/<doc>.json. A página roda como Leonardo;
// o Matheus de teste é "u_mat" e assume o papel técnico se ele estiver sem titular;
// o Guilherme de teste é "u_gui" e assume o papel de design se ele estiver sem titular.
// No navegador, __comoUsuario("u_mat") troca a pessoa sem recarregar (o banco falso continua).
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

export const LEO = "u_FWq3ozyTgU9nJY1s0NcFaQ";
export const MAT = "u_mat";
export const GUI = "u_gui";

/** Lê a cópia do banco: { "<caminho da coleção>": { <id>: dados } }. */
export function lerBanco(pasta) {
  const out = {};
  const andar = (dir) => {
    for (const nome of readdirSync(dir)) {
      const p = join(dir, nome);
      if (statSync(p).isDirectory()) { andar(p); continue; }
      if (!nome.endsWith(".json")) continue;
      const col = relative(pasta, dir).split(sep).join("/");
      (out[col] ??= {})[nome.slice(0, -5)] = JSON.parse(readFileSync(p, "utf8"));
    }
  };
  andar(pasta);
  const papeis = out.config?.papeis;
  if (papeis && !papeis.tecnica) papeis.tecnica = MAT;
  if (papeis && !papeis.design) papeis.design = GUI;
  return out;
}

const SHIM = `
(function(){
const B = window.__BANCO; const subs = [];
const snap = (c) => ({ docs: Object.entries(B[c] || {}).map(([id, v]) => ({ id, data: () => structuredClone(v) })), metadata: { fromCache: false } });
const emitir = () => { for (const [c, f] of subs) f(snap(c)); };
// Imita a regra "write: self" do banco real: ninguém grava no caminho de outra pessoa.
const PROPRIOS = /^(aprovacoes|mudancas|pedidos|orquestradores)\\/([^/]+)/;
const checar = (c) => { const m = c.match(PROPRIOS); if (m && m[2] !== window.__EU) { const e = new Error("permission-denied"); e.code = "permission-denied"; throw e; } };
const doc = (p) => { const i = p.lastIndexOf("/"), c = p.slice(0, i), id = p.slice(i + 1);
  return { set: async (v) => { checar(p); (B[c] ??= {})[id] = structuredClone(v); window.__ESCRITAS.push({ op: "set", p }); emitir(); },
    update: async (v) => { checar(p); (B[c] ??= {})[id] = { ...(B[c][id] || {}), ...structuredClone(v) }; window.__ESCRITAS.push({ op: "update", p }); emitir(); },
    delete: async () => { checar(p); delete (B[c] || {})[id]; window.__ESCRITAS.push({ op: "delete", p }); emitir(); } }; };
const db = { collection: (c) => ({ onSnapshot: (f) => { subs.push([c, f]); setTimeout(() => f(snap(c)), 0); return () => {}; } }), doc };
const NOMES = { "${LEO}": "Leonardo Raganicchi", "${MAT}": "Matheus Gomes", "${GUI}": "Guilherme Florim" };
const user = { id: async () => window.__EU, can: async () => true, isOwner: async () => window.__EU === "${LEO}",
  profiles: async (ids) => Object.fromEntries(ids.map((i) => [i, { id: i, name: NOMES[i] ?? "" }])),
  search: async () => [{ id: "${MAT}", name: "Matheus Gomes" }] };
window.__EU = new URLSearchParams(location.search).get("eu") || "${LEO}";
window.__ESCRITAS = [];
window.claude = { use: async (n) => (n === "db" ? db : n === "user" ? user : n === "downloads" ? { save: async () => ({}) } : null) };
// Troca a pessoa na mesma página: o banco falso é mantido.
window.__comoUsuario = (uid) => { window.__EU = uid; S.eu = uid; S.souDono = uid === "${LEO}"; S.foco = null; S.pulados.clear(); render(); };
})();`;

export function montarPrevia(pasta, saida, pagina = fileURLToPath(new URL("../painel/rock-mall.html", import.meta.url))) {
  const banco = lerBanco(pasta);
  const html = readFileSync(pagina, "utf8");
  const json = JSON.stringify(banco).replace(/</g, "\\u003c");
  writeFileSync(saida, `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<script>window.__BANCO=${json};${SHIM}</script></head><body>${html}</body></html>`);
  return saida;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , pasta, saida] = process.argv;
  if (!pasta || !saida) { console.error("uso: node testes/previa.mjs <pasta-do-banco> <saida.html>"); process.exit(1); }
  console.log(montarPrevia(pasta, saida));
}
