// Chrome sem janela, controlado pelo protocolo DevTools. Sem dependências (Node 22+).
//   const nav = await abrir(); await nav.ir("file:///..."); await nav.js("1+1"); await nav.foto("x.png"); nav.fechar();
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

export async function abrir({ porta = 9333 + Math.floor(Math.random() * 500), largura = 1366, altura = 900 } = {}) {
  const perfil = mkdtempSync(join(tmpdir(), "painel-chrome-"));
  const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${porta}`, `--user-data-dir=${perfil}`, "--no-first-run", "--allow-file-access-from-files", "about:blank"], { stdio: "ignore" });
  let ws;
  for (let i = 0; i < 75 && !ws; i++) {
    try { const l = await (await fetch(`http://127.0.0.1:${porta}/json`)).json(); const pg = l.find((x) => x.type === "page"); if (pg) ws = new WebSocket(pg.webSocketDebuggerUrl); } catch {}
    if (!ws) await dormir(200);
  }
  if (!ws) { chrome.kill(); throw new Error("Chrome não abriu"); }
  await new Promise((r) => ws.addEventListener("open", r));
  let n = 0; const pend = {}; const erros = [];
  ws.addEventListener("message", (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; }
    if (d.method === "Runtime.exceptionThrown") erros.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text);
    if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") erros.push(d.params.args.map((a) => a.value ?? a.description).join(" "));
  });
  const enviar = (method, params = {}) => new Promise((r) => { const id = ++n; pend[id] = r; ws.send(JSON.stringify({ id, method, params })); });
  await enviar("Runtime.enable"); await enviar("Page.enable");
  await enviar("Emulation.setDeviceMetricsOverride", { width: largura, height: altura, deviceScaleFactor: 1, mobile: largura < 600 });
  const js = async (expr) => {
    const r = await enviar("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? "erro no js");
    return r.result?.result?.value;
  };
  return {
    erros, js, dormir,
    ir: async (url, espera = 1200) => { await enviar("Page.navigate", { url }); await dormir(espera); },
    /** Espera até a expressão ser verdadeira (ou estoura). */
    ate: async (expr, ms = 5000) => { const fim = Date.now() + ms; while (Date.now() < fim) { if (await js(`!!(${expr})`)) return; await dormir(100); } throw new Error(`não aconteceu: ${expr}`); },
    tamanho: (w, h) => enviar("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 }),
    foto: async (arquivo, inteira = false) => { const r = await enviar("Page.captureScreenshot", { format: "png", captureBeyondViewport: inteira }); writeFileSync(arquivo, Buffer.from(r.result.data, "base64")); },
    fechar: () => { ws.close(); chrome.kill(); },
  };
}
