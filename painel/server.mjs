#!/usr/bin/env node
// Painel do Rock Mall: servidor sem dependências (só módulos nativos do Node 18+).
// Uso: node painel/server.mjs            → http://127.0.0.1:4320
//      PORT=5000 node painel/server.mjs  → outra porta
// Os dados ficam em dados/*.json (fonte de verdade, legíveis por gente e por agentes). O painel só lê e grava ali.
import { createServer } from "node:http";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, renameSync, watch, writeFileSync } from "node:fs";
import { dirname, extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = dirname(fileURLToPath(import.meta.url));
export const RAIZ = join(AQUI, "..");
export const DADOS = join(RAIZ, "dados");
export const ARQUIVOS = ["capacidades", "problemas", "referencias", "estudos", "decisoes", "pendencias", "roadmap"];

const TIPOS = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".png": "image/png",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".md": "text/markdown; charset=utf-8",
};

const etag = (texto) => `"${createHash("sha1").update(texto).digest("hex").slice(0, 16)}"`;
const caminhoDados = (nome) => join(DADOS, `${nome}.json`);

export function lerArquivo(nome) {
  const caminho = caminhoDados(nome);
  const texto = existsSync(caminho) ? readFileSync(caminho, "utf8") : "null";
  return { texto, versao: etag(texto), dados: JSON.parse(texto) };
}

export function lerTudo() {
  const dados = {}, versoes = {};
  for (const nome of ARQUIVOS) {
    const { dados: d, versao } = lerArquivo(nome);
    dados[nome] = d;
    versoes[nome] = versao;
  }
  return { dados, versoes };
}

/** Grava de forma atômica (.tmp + rename). Recusa se a versão esperada não for a atual (outra pessoa ou agente gravou antes). */
export function gravarArquivo(nome, conteudo, versaoEsperada) {
  if (!ARQUIVOS.includes(nome)) return { status: 404, erro: "arquivo desconhecido" };
  const atual = lerArquivo(nome);
  if (versaoEsperada && versaoEsperada !== atual.versao) return { status: 409, erro: "o arquivo mudou desde a leitura; recarregue" };
  const texto = `${JSON.stringify(conteudo, null, 2)}\n`;
  const caminho = caminhoDados(nome);
  writeFileSync(`${caminho}.tmp`, texto);
  renameSync(`${caminho}.tmp`, caminho);
  return { status: 200, versao: etag(texto) };
}

const enviar = (res, status, corpo, tipo = "application/json; charset=utf-8", extra = {}) => {
  res.writeHead(status, { "content-type": tipo, "cache-control": "no-store", ...extra });
  res.end(typeof corpo === "string" || Buffer.isBuffer(corpo) ? corpo : JSON.stringify(corpo));
};

const lerCorpo = (req) => new Promise((ok, falha) => {
  let tamanho = 0;
  const partes = [];
  req.on("data", (p) => {
    tamanho += p.length;
    if (tamanho > 5 * 1024 * 1024) { falha(new Error("corpo grande demais")); req.destroy(); }
    else partes.push(p);
  });
  req.on("end", () => ok(Buffer.concat(partes).toString("utf8")));
  req.on("error", falha);
});

// Arquivos estáticos: só dentro de painel/ e contexto/ (o estudo original abre pelo painel).
function estatico(res, url) {
  const relativo = url === "/" ? "/painel/index.html" : url.startsWith("/contexto/") ? url : `/painel${url}`;
  const caminho = normalize(join(RAIZ, decodeURIComponent(relativo)));
  const permitido = [join(RAIZ, "painel") + sep, join(RAIZ, "contexto") + sep].some((p) => caminho.startsWith(p));
  if (!permitido || !existsSync(caminho) || caminho.endsWith(".mjs")) return enviar(res, 404, { erro: "não encontrado" });
  return enviar(res, 200, readFileSync(caminho), TIPOS[extname(caminho)] ?? "application/octet-stream");
}

export function criarServidor() {
  const ouvintes = new Set();
  let aviso, vigia;
  try {
    // Agente ou pessoa que grava em dados/ faz o painel recarregar sozinho.
    vigia = watch(DADOS, (_, arquivo) => {
      if (!arquivo?.endsWith(".json")) return;
      clearTimeout(aviso);
      aviso = setTimeout(() => { for (const r of ouvintes) r.write(`data: ${arquivo}\n\n`); }, 150);
    });
  } catch { /* sem watch, o botão recarregar resolve */ }

  const servidor = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://x").pathname;
      if (url === "/api/dados" && req.method === "GET") return enviar(res, 200, lerTudo());
      if (url === "/api/eventos") {
        res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store", connection: "keep-alive" });
        res.write(": ok\n\n");
        ouvintes.add(res);
        req.on("close", () => ouvintes.delete(res));
        return;
      }
      const m = url.match(/^\/api\/dados\/([a-z]+)$/);
      if (m && req.method === "PUT") {
        let conteudo;
        try { conteudo = JSON.parse(await lerCorpo(req)); } catch { return enviar(res, 400, { erro: "JSON inválido" }); }
        const r = gravarArquivo(m[1], conteudo, req.headers["if-match"]);
        return enviar(res, r.status, r.erro ? { erro: r.erro } : { versao: r.versao });
      }
      if (req.method === "GET") return estatico(res, url);
      return enviar(res, 405, { erro: "método não permitido" });
    } catch (e) {
      return enviar(res, 500, { erro: String(e.message ?? e) });
    }
  });
  servidor.on("close", () => {
    vigia?.close();
    for (const r of ouvintes) r.end();
  });
  const fechar = servidor.close.bind(servidor);
  servidor.close = (cb) => { fechar(cb); servidor.closeAllConnections?.(); return servidor; };
  return servidor;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === normalize(process.argv[1])) {
  const porta = Number(process.env.PORT) || 4320;
  criarServidor().listen(porta, "127.0.0.1", () => {
    console.log(`Painel do Rock Mall em http://127.0.0.1:${porta}  (Ctrl+C para parar)`);
  });
}
