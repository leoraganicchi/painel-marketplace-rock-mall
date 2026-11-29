// node render.mjs <filme.html> <saida.mp4> <ffmpeg> [--quadros t1,t2,...  (só PNGs de conferência)]
import fs from "fs"; import { spawn } from "child_process"; import path from "path";
const [, , html, out, FF, flag, lista] = process.argv;
const dir = path.dirname(out), FPS = 30;
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--remote-debugging-port=9334", `--user-data-dir=${dir}/prof`, "--no-first-run", "--autoplay-policy=no-user-gesture-required", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws; for (let i = 0; i < 50; i++) { try { const l = await (await fetch("http://127.0.0.1:9334/json")).json(); const pg = l.find((x) => x.type === "page"); if (pg) { ws = new WebSocket(pg.webSocketDebuggerUrl); break; } } catch {} await sleep(200); }
await new Promise((r) => ws.addEventListener("open", r));
let n = 0; const pend = {}, erros = [];
ws.addEventListener("message", (m) => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; } if (d.method === "Runtime.exceptionThrown") erros.push(JSON.stringify(d.params.exceptionDetails).slice(0, 300)); });
const send = (method, params = {}) => new Promise((r) => { const id = ++n; pend[id] = r; ws.send(JSON.stringify({ id, method, params })); });
const ev = async (js) => { const r = await send("Runtime.evaluate", { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; };
await send("Runtime.enable"); await send("Page.enable");
await send("Page.navigate", { url: "file://" + path.resolve(html) }); await sleep(1200);
await ev("window.pronto");
const quadroJpg = async (t, tipo = "image/jpeg") => Buffer.from((await ev(`(quadro(${t}), document.getElementById('tela').toDataURL('${tipo}', 0.95))`)).split(",")[1], "base64");
if (flag === "--quadros") {
  for (const t of lista.split(",")) fs.writeFileSync(`${dir}/q_${t}.png`, await quadroJpg(+t, "image/png"));
  console.log("quadros ok", erros.join("\n"));
} else {
  const DUR = await ev("DUR");
  fs.writeFileSync(`${dir}/som.wav`, Buffer.from(await ev("wav()"), "base64"));
  const ff = spawn(FF, ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-i", `${dir}/som.wav`, "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-vf", "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", out], { stdio: ["pipe", "inherit", "inherit"] });
  for (let f = 0; f < DUR * FPS; f++) { const b = await quadroJpg(f / FPS); if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once("drain", r)); }
  ff.stdin.end(); await new Promise((r) => ff.on("close", r));
  console.log("mp4 ok", fs.statSync(out).size, erros.join("\n"));
}
ws.close(); chrome.kill();
