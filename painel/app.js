// Painel do Rock Mall. JavaScript puro, sem build. Lê e grava dados/*.json pelo servidor local.
"use strict";

const S = { dados: null, versoes: {}, vista: "visao", gaveta: null, filtros: { lado: "todos", modulo: "todos", texto: "" }, gravando: 0 };
const NAO = "nao-classificado";
const $ = (sel, raiz = document) => raiz.querySelector(sel);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const num = (n, casas = 1) => (Math.round(n * 10 ** casas) / 10 ** casas).toLocaleString("pt-BR");
const dataBR = (d) => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
const somaSemanas = (d, sem) => new Date(d.getTime() + sem * 7 * 864e5);

const ICONES = {
  visao: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  problemas: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>',
  solucoes: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
  benchmarks: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  roadmap: '<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="10" rx="1.5"/><rect x="17" y="4" width="4" height="13" rx="1.5"/>',
  auditoria: '<path d="M9 11l2 2 4-4"/><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/>',
  decisoes: '<path d="M4 6h16M4 12h10M4 18h7"/><path d="M17 15l2 2 3-4"/>',
  estudos: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h6M8 11h6"/>',
};

const VISTAS = [
  { id: "visao", nome: "Visão geral", grupo: "Painel", sub: "Onde estamos: problemas, MVP, estudos e o que espera decisão." },
  { id: "problemas", nome: "Problemas de negócio", grupo: "Entender", sub: "O que vale resolver, para quem opera (admin) e para quem compra (cliente), com a evidência de cada um." },
  { id: "benchmarks", nome: "Benchmarks", grupo: "Entender", sub: "Referências de mercado na mesma rubrica. Célula com 'h' é hipótese: só vira fato com evidência num estudo." },
  { id: "auditoria", nome: "Auditoria do estudo", grupo: "Entender", sub: "As decisões do estudo de 24/11 confrontadas com o mercado: o que se sustenta e o que precisa mudar." },
  { id: "solucoes", nome: "Soluções", grupo: "Decidir", sub: "Para cada problema, as capacidades que o resolvem, como o mercado faz e como fica no nosso contexto." },
  { id: "roadmap", nome: "Roadmap e MVP", grupo: "Decidir", sub: "Arraste cada capacidade para a fase. A recomendação vem dos estudos; o prazo, das premissas do time." },
  { id: "decisoes", nome: "Decisões e pendências", grupo: "Decidir", sub: "Propostas esperando resposta, o que já decidimos e as dúvidas que dependem de outros times." },
  { id: "estudos", nome: "Estudos", grupo: "Executar", sub: "A fila do orquestrador: cada estudo com objetivo, modelo do agente e onde grava o resultado." },
];

// ---------- dados ----------
async function carregar() {
  const r = await fetch("/api/dados", { cache: "no-store" });
  const j = await r.json();
  S.dados = j.dados;
  S.versoes = j.versoes;
}

async function salvar(nome) {
  S.gravando++;
  try {
    const r = await fetch(`/api/dados/${nome}`, {
      method: "PUT", headers: { "content-type": "application/json", "if-match": S.versoes[nome] }, body: JSON.stringify(S.dados[nome]),
    });
    const j = await r.json();
    if (r.status === 409) { alert("Este arquivo mudou enquanto você editava (outra pessoa ou um agente gravou). O painel vai recarregar."); await carregar(); render(); return false; }
    if (!r.ok) { alert(`Não consegui gravar: ${j.erro}`); return false; }
    S.versoes[nome] = j.versao;
    return true;
  } finally { setTimeout(() => S.gravando--, 400); }
}

const caps = () => S.dados.capacidades?.itens ?? [];
const capPorId = (id) => caps().find((c) => c.id === id);
const probs = () => S.dados.problemas?.itens ?? [];
const rm = () => S.dados.roadmap;
const fases = () => rm().fases;
const faseDe = (id) => rm().alocacao[id] ?? NAO;
const nomeFase = (id) => (id === NAO ? "Não classificado" : fases().find((f) => f.id === id)?.nome ?? id);
const ordemFase = (id) => (id === NAO ? 999 : fases().findIndex((f) => f.id === id));

function capacidadeEfetiva() {
  const c = rm().config;
  const pessoas = c.time.reduce((s, t) => s + Number(t.qtd) * Number(t.codigo), 0);
  return pessoas * (1 - Number(c.sustentacao));
}
/** Semanas de calendário para um esforço em semanas-dev tradicionais. */
function semanas(esforco) {
  const c = rm().config;
  const cap = capacidadeEfetiva();
  if (!cap || !c.fatorIA) return Infinity;
  return (esforco / Number(c.fatorIA)) * (1 + Number(c.buffer)) / cap;
}
function resumoFase(id) {
  const itens = caps().filter((c) => faseDe(c.id) === id);
  const min = itens.reduce((s, c) => s + Number(c.esforco.min), 0);
  const max = itens.reduce((s, c) => s + Number(c.esforco.max), 0);
  return { itens, min, max, semMin: semanas(min), semMax: semanas(max) };
}
/** Datas acumuladas: fases em sequência a partir do início, exceto "fora". */
function calendario() {
  let ini = new Date(`${rm().config.inicio}T12:00:00`), iniMax = ini;
  const out = {};
  for (const f of fases()) {
    if (f.id === "fora") continue;
    const r = resumoFase(f.id);
    out[f.id] = { inicioMin: ini, inicioMax: iniMax, fimMin: somaSemanas(ini, r.semMin), fimMax: somaSemanas(iniMax, r.semMax), ...r };
    ini = out[f.id].fimMin; iniMax = out[f.id].fimMax;
  }
  return out;
}
/** Dependência numa fase posterior (ou sem fase) quebra o roadmap. */
function depsQuebradas(cap) {
  const minha = ordemFase(faseDe(cap.id));
  return (cap.depende ?? []).filter((d) => {
    const dep = capPorId(d);
    if (!dep) return false;
    const f = faseDe(d);
    return f === "fora" || ordemFase(f) > minha;
  });
}

// ---------- layout ----------
function svg(nome) { return `<svg viewBox="0 0 24 24">${ICONES[nome]}</svg>`; }
function tagLado(l) { const n = { admin: "Admin", cliente: "Cliente", ambos: "Admin e cliente", plataforma: "Plataforma" }[l] ?? l; return `<span class="tag ${esc(l)}">${esc(n)}</span>`; }
function pontos(n) { return `<span class="pontos">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "c" : ""}"></i>`).join("")}</span>`; }

function renderNav() {
  const cont = {
    problemas: probs().length, benchmarks: S.dados.referencias?.itens?.length ?? 0, auditoria: S.dados.decisoes?.auditoria?.length ?? 0,
    solucoes: caps().length, roadmap: caps().filter((c) => faseDe(c.id) === NAO).length || "",
    decisoes: (S.dados.decisoes?.propostas ?? []).filter((p) => p.status === "aberta").length || "",
    estudos: (S.dados.estudos?.itens ?? []).filter((e) => e.status !== "feito").length,
  };
  let grupo = "";
  $("#nav").innerHTML = VISTAS.map((v) => {
    const g = v.grupo !== grupo ? `<div class="grupo">${(grupo = v.grupo)}</div>` : "";
    return `${g}<a href="#${v.id}" class="${S.vista === v.id ? "ativo" : ""}">${svg(v.id)}${esc(v.nome)}<span class="n">${esc(cont[v.id] ?? "")}</span></a>`;
  }).join("");
}

function render() {
  if (!S.dados) return;
  const v = VISTAS.find((x) => x.id === S.vista) ?? VISTAS[0];
  $("#titulo").textContent = v.nome;
  $("#subtitulo").textContent = v.sub;
  $("#acoes-topo").innerHTML = "";
  renderNav();
  const x = window.scrollX, y = window.scrollY;
  const quadro = $(".quadro")?.scrollLeft ?? 0;
  ({ visao: vVisao, problemas: vProblemas, benchmarks: vBenchmarks, auditoria: vAuditoria, solucoes: vSolucoes, roadmap: vRoadmap, decisoes: vDecisoes, estudos: vEstudos })[v.id]();
  window.scrollTo(x, y);
  if ($(".quadro")) $(".quadro").scrollLeft = quadro;
  renderGaveta();
}

// ---------- visão geral ----------
function vVisao() {
  const cal = calendario();
  const mvp = cal.mvp;
  const classif = caps().filter((c) => faseDe(c.id) !== NAO).length;
  const estudos = S.dados.estudos.itens;
  const feitos = estudos.filter((e) => e.status === "feito").length;
  const abertas = S.dados.decisoes.propostas.filter((p) => p.status === "aberta");
  const diverg = caps().filter((c) => faseDe(c.id) !== NAO && c.recomendacao?.fase && faseDe(c.id) !== c.recomendacao.fase).length;
  const recMvp = caps().filter((c) => c.recomendacao?.fase === "mvp");
  const recMin = semanas(recMvp.reduce((s, c) => s + c.esforco.min, 0)), recMax = semanas(recMvp.reduce((s, c) => s + c.esforco.max, 0));
  const topo = [...probs()].sort((a, b) => b.impacto * b.urgencia - a.impacto * a.urgencia).slice(0, 6);

  $("#vista").innerHTML = `
  <div class="grade g4">
    <div class="cartao kpi"><div class="rot">MVP escolhido</div>
      <div class="val">${mvp.itens.length ? `${num(mvp.semMin, 0)}–${num(mvp.semMax, 0)} sem` : "—"}</div>
      <div class="det">${mvp.itens.length ? `${mvp.itens.length} capacidades · fim entre ${dataBR(mvp.fimMin)} e ${dataBR(mvp.fimMax)}` : "Arraste capacidades para o MVP no Roadmap"}</div></div>
    <div class="cartao kpi"><div class="rot">MVP recomendado</div>
      <div class="val">${num(recMin, 0)}–${num(recMax, 0)} sem</div><div class="det">${recMvp.length} capacidades, pela recomendação atual</div></div>
    <div class="cartao kpi"><div class="rot">Capacidades classificadas</div>
      <div class="val">${classif}/${caps().length}</div><div class="barra"><i style="width:${(classif / caps().length) * 100}%"></i></div>
      <div class="det">${diverg ? `${diverg} fora da recomendação` : "sem divergência da recomendação"}</div></div>
    <div class="cartao kpi"><div class="rot">Estudos</div>
      <div class="val">${feitos}/${estudos.length}</div><div class="barra"><i style="width:${(feitos / estudos.length) * 100}%"></i></div>
      <div class="det">${estudos.filter((e) => e.status === "pronto").length} prontos para o orquestrador</div></div>
  </div>
  <div class="grade g2" style="margin-top:14px">
    <div class="cartao"><h3>Esperando sua decisão</h3>
      ${abertas.length ? `<ul class="lista-simples">${abertas.map((p) => `<li><a href="#decisoes">${esc(p.pergunta)}</a></li>`).join("")}</ul>` : '<p class="vazio">Nada aberto.</p>'}</div>
    <div class="cartao"><h3>Premissas do prazo</h3>
      <p class="meta" style="margin-top:6px">${esc(rm().config.time.map((t) => `${t.qtd} ${t.papel}`).join(" · "))}. Sustentação ${num(rm().config.sustentacao * 100, 0)}%, fator de IA ${num(rm().config.fatorIA)}×, margem ${num(rm().config.buffer * 100, 0)}%.</p>
      <p style="margin-top:6px">Capacidade efetiva: <b>${num(capacidadeEfetiva(), 2)}</b> dev por semana. <a href="#roadmap">Ajustar</a></p></div>
  </div>
  <h2>Problemas que mais pesam</h2>
  <table><tr><th>Problema</th><th>Lado</th><th>Impacto</th><th>Urgência</th><th>Status</th><th>Capacidades</th></tr>
  ${topo.map((p) => `<tr><td>${esc(p.titulo)}</td><td>${tagLado(p.lado)}</td><td>${pontos(p.impacto)}</td><td>${pontos(p.urgencia)}</td>
    <td>${p.status === "validado" ? '<span class="tag ok">validado</span>' : '<span class="tag alerta">hipótese</span>'}</td>
    <td class="mono">${caps().filter((c) => c.problemas.includes(p.id)).length}</td></tr>`).join("")}</table>
  <h2>Próximos estudos</h2>
  <table><tr><th>Estudo</th><th>Status</th><th>Modelo</th><th>Objetivo</th></tr>
  ${estudos.filter((e) => e.status !== "feito").slice(0, 6).map((e) => `<tr><td><b>${esc(e.id)}</b> ${esc(e.titulo)}</td><td>${tagStatus(e.status)}</td><td>${esc(e.modelo)}</td><td class="meta">${esc(e.objetivo)}</td></tr>`).join("")}</table>`;
}

// ---------- problemas ----------
function vProblemas() {
  const f = S.filtros.lado;
  const lista = probs().filter((p) => f === "todos" || p.lado === f || (p.lado === "ambos" && f !== "plataforma"))
    .sort((a, b) => b.impacto * b.urgencia - a.impacto * a.urgencia);
  $("#vista").innerHTML = `${filtroLado()}
  <div class="grade g2">${lista.map((p) => {
    const cs = caps().filter((c) => c.problemas.includes(p.id));
    return `<div class="cartao prob">
      <div class="tags">${tagLado(p.lado)}${p.status === "validado" ? '<span class="tag ok">validado</span>' : '<span class="tag alerta">hipótese</span>'}<span class="tag">${esc(p.origem)}</span></div>
      <h3>${esc(p.titulo)}</h3><p>${esc(p.descricao)}</p>
      <p class="ev">${esc(p.evidencia)}</p>
      <div class="score"><span>Impacto ${pontos(p.impacto)}</span><span>Urgência ${pontos(p.urgencia)}</span></div>
      <div class="tags" style="margin-top:10px">${cs.length ? cs.map((c) => `<a class="tag roxo" href="#" data-cap="${esc(c.id)}">${esc(c.titulo)}</a>`).join("") : '<span class="tag alerta">sem solução mapeada</span>'}</div>
    </div>`;
  }).join("")}</div>`;
}
function filtroLado() {
  const op = [["todos", "Todos"], ["admin", "Admin"], ["cliente", "Cliente"], ["plataforma", "Plataforma"]];
  return `<div class="filtros">${op.map(([v, n]) => `<button class="chip ${S.filtros.lado === v ? "on" : ""}" data-lado="${v}">${n}</button>`).join("")}</div>`;
}

// ---------- benchmarks ----------
function vBenchmarks() {
  const R = S.dados.referencias;
  const rot = { forte: "forte", parcial: "parcial", "nao-tem": "não tem", "a-estudar": "a estudar" };
  $("#vista").innerHTML = `
  <div style="overflow-x:auto"><table class="matriz">
    <tr><th>Tema da rubrica</th>${R.itens.map((r) => `<th>${esc(r.nome)}<div class="meta">${esc(r.tipo)} · rodada ${esc(r.rodada)}</div></th>`).join("")}</tr>
    ${R.temas.map((t) => `<tr><td><b>${esc(t.nome)}</b><div class="meta">${esc(t.pergunta)}</div></td>
      ${R.itens.map((r) => {
        const n = r.notas?.[t.id];
        const nivel = n?.nivel ?? "a-estudar";
        return `<td class="cel" data-ref="${esc(r.id)}" data-tema="${esc(t.id)}"><span class="nivel ${nivel}">${rot[nivel]}${n?.hipotese ? '<span class="h">h</span>' : ""}</span></td>`;
      }).join("")}</tr>`).join("")}
  </table></div>
  <h2>Boas práticas</h2>
  <table><tr><th>Prática</th><th>Onde aparece</th><th>Status</th><th>No Rock Mall</th></tr>
  ${R.boasPraticas.map((b) => `<tr><td>${esc(b.texto)}</td><td>${b.refs.map((id) => esc(R.itens.find((r) => r.id === id)?.nome ?? id)).join(", ")}</td>
    <td>${b.status === "hipotese" ? '<span class="tag alerta">hipótese</span>' : '<span class="tag ok">com evidência</span>'}</td><td class="meta">${esc(b.aplica)}</td></tr>`).join("")}</table>`;
}

// ---------- auditoria ----------
function vAuditoria() {
  const rot = { "a-auditar": ["a auditar", ""], aderente: ["aderente", "ok"], divergente: ["divergente", "crit"], "sem-paralelo": ["sem paralelo", "roxo"] };
  const refs = S.dados.referencias.itens;
  $("#vista").innerHTML = `
  <table><tr><th>Decisão do estudo</th><th>O que diz</th><th>Pergunta da auditoria</th><th>Comparar com</th><th>Veredito</th></tr>
  ${S.dados.decisoes.auditoria.map((a) => { const [n, c] = rot[a.veredito] ?? [a.veredito, ""]; return `<tr>
    <td><b>${esc(a.tema)}</b><div class="meta">${esc(a.data)}</div></td><td>${esc(a.texto)}</td><td class="meta">${esc(a.pergunta)}</td>
    <td class="meta">${a.refs.map((id) => esc(refs.find((r) => r.id === id)?.nome ?? id)).join(", ")}</td><td><span class="tag ${c}">${n}</span></td></tr>`; }).join("")}
  </table>`;
}

// ---------- soluções ----------
function vSolucoes() {
  const lista = [...probs()].sort((a, b) => b.impacto * b.urgencia - a.impacto * a.urgencia);
  $("#vista").innerHTML = lista.map((p) => {
    const cs = caps().filter((c) => c.problemas.includes(p.id));
    return `<h2>${esc(p.titulo)} ${tagLado(p.lado)}</h2>
    ${cs.length ? `<table><tr><th style="width:24%">Capacidade</th><th style="width:28%">Como o mercado resolve</th><th style="width:28%">No nosso contexto</th><th>Fase</th></tr>
      ${cs.map((c) => `<tr><td><a href="#" data-cap="${esc(c.id)}"><b>${esc(c.titulo)}</b></a><div class="meta">${esc(c.modulo)}</div></td>
        <td>${esc(c.mercado) || '<span class="vazio">a estudar</span>'}</td><td>${esc(c.contexto) || '<span class="vazio">—</span>'}</td>
        <td>${tagFase(c)}</td></tr>`).join("")}</table>` : '<p class="aviso">Nenhuma capacidade resolve este problema ainda.</p>'}`;
  }).join("");
}
function tagFase(c) {
  const f = faseDe(c.id), r = c.recomendacao?.fase;
  const atual = `<span class="tag ${f === "mvp" ? "roxo" : ""}">${esc(nomeFase(f))}</span>`;
  return r && r !== f ? `${atual}<div class="meta" style="margin-top:4px">recomendado: ${esc(nomeFase(r))}</div>` : atual;
}

// ---------- roadmap ----------
function vRoadmap() {
  const c = rm().config;
  const cal = calendario();
  const ids = [NAO, ...fases().map((f) => f.id)];
  const filtrados = caps().filter((x) => (S.filtros.lado === "todos" || x.lado === S.filtros.lado || (x.lado === "ambos" && S.filtros.lado !== "plataforma"))
    && (S.filtros.modulo === "todos" || x.modulo === S.filtros.modulo)
    && (!S.filtros.texto || `${x.titulo} ${x.descricao}`.toLowerCase().includes(S.filtros.texto.toLowerCase())));
  const mods = S.dados.capacidades.modulos;
  const ordemMod = (m) => mods.indexOf(m);

  $("#acoes-topo").innerHTML = `
    <button class="btn" data-acao="nova-cap">+ Capacidade</button>
    <button class="btn" data-acao="nova-fase">+ Fase</button>
    <button class="btn" data-acao="limpar">Limpar classificação</button>
    <button class="btn prim" data-acao="recomendar">Preencher com a recomendação</button>`;

  const coluna = (id) => {
    const f = fases().find((x) => x.id === id);
    const itens = filtrados.filter((x) => faseDe(x.id) === id).sort((a, b) => ordemMod(a.modulo) - ordemMod(b.modulo) || a.titulo.localeCompare(b.titulo));
    const r = id === NAO ? null : resumoFase(id);
    const k = cal[id];
    return `<div class="coluna ${id === "mvp" ? "mvp" : ""}" data-fase="${esc(id)}">
      <div class="cab">
        <h3><span class="nome" data-renomear="${esc(id)}" title="${id === NAO ? "" : "Duplo clique para renomear"}">${esc(nomeFase(id))}</span>
          ${id !== NAO && id !== "mvp" && id !== "fora" ? `<button class="icone-x" title="Remover fase" data-remover="${esc(id)}">×</button>` : ""}</h3>
        ${f?.objetivo ? `<div class="obj">${esc(f.objetivo)}</div>` : id === NAO ? '<div class="obj">Arraste para uma fase. O selo mostra a sugestão.</div>' : ""}
        ${r ? `<div class="nums"><span><b>${r.itens.length}</b> itens · <b>${num(r.min)}–${num(r.max)}</b> sem-dev</span>${id !== "fora" ? `<span><b>${num(r.semMin)}–${num(r.semMax)}</b> sem</span>` : ""}</div>
          ${k && r.itens.length ? `<div class="datas">${dataBR(k.inicioMin)} → fim entre ${dataBR(k.fimMin)} e ${dataBR(k.fimMax)}</div>` : ""}` : `<div class="nums"><span><b>${itens.length}</b> itens</span></div>`}
      </div>
      <div class="lista">${itens.map(cartaoCap).join("") || '<p class="vazio meta" style="padding:6px">Solte aqui</p>'}</div>
    </div>`;
  };

  const pess = c.time;
  $("#vista").innerHTML = `
  <div class="premissas">
    <div class="cartao"><h3>Time</h3>
      <table class="time" style="margin-top:8px;border:0"><tr><th>Papel</th><th>Pessoas</th><th>Fração em código</th><th>Nota</th></tr>
      ${pess.map((t, i) => `<tr><td>${esc(t.papel)}</td><td><input type="number" min="0" step="1" value="${esc(t.qtd)}" data-time="${i}" data-campo="qtd"></td>
        <td><input type="number" min="0" max="1" step="0.1" value="${esc(t.codigo)}" data-time="${i}" data-campo="codigo"></td><td class="meta">${esc(t.nota)}</td></tr>`).join("")}</table></div>
    <div class="cartao"><h3>Premissas do prazo</h3>
      <div class="campos" style="margin-top:8px">
        <label>Início<input type="date" value="${esc(c.inicio)}" data-conf="inicio"></label>
        <label>Sustentação<input type="number" min="0" max="0.9" step="0.05" value="${esc(c.sustentacao)}" data-conf="sustentacao"></label>
        <label>Fator de IA<input type="number" min="0.5" max="6" step="0.1" value="${esc(c.fatorIA)}" data-conf="fatorIA"></label>
        <label>Margem<input type="number" min="0" max="1" step="0.05" value="${esc(c.buffer)}" data-conf="buffer"></label>
      </div>
      <p class="capef">Capacidade efetiva <b>${num(capacidadeEfetiva(), 2)} dev/semana</b>. Semanas = esforço ÷ ${num(c.fatorIA)} × ${num(1 + Number(c.buffer), 2)} ÷ ${num(capacidadeEfetiva(), 2)}. Esforço em semanas-dev sem IA.</p></div>
  </div>
  <div class="filtros">${filtroLado().replace(/^<div class="filtros">|<\/div>$/g, "")}
    <select class="busca" data-filtro="modulo"><option value="todos">Todos os módulos</option>${mods.map((m) => `<option ${S.filtros.modulo === m ? "selected" : ""}>${esc(m)}</option>`).join("")}</select>
    <input class="busca" placeholder="Buscar capacidade" value="${esc(S.filtros.texto)}" data-filtro="texto"></div>
  <div class="quadro">${ids.map(coluna).join("")}</div>
  ${linhaDoTempo(cal)}`;
  ligarArraste();
}

function cartaoCap(c) {
  const f = faseDe(c.id), rec = c.recomendacao?.fase;
  const quebradas = depsQuebradas(c);
  let selo = "";
  if (rec && f === NAO) selo = `<span class="tag roxo">sugestão: ${esc(nomeFase(rec))}</span>`;
  else if (rec && rec !== f) selo = `<span class="tag alerta">rec.: ${esc(nomeFase(rec))}</span>`;
  else if (rec) selo = '<span class="tag ok">recomendado</span>';
  return `<div class="item ${rec && f !== NAO && rec !== f ? "diverge" : ""}" draggable="true" data-id="${esc(c.id)}">
    <div class="t">${esc(c.titulo)}</div>
    <div class="tags" style="margin-top:6px">${tagLado(c.lado)}<span class="tag">${esc(c.modulo)}</span></div>
    ${quebradas.length ? `<div class="dep">Depende de item em fase posterior: ${quebradas.map((d) => esc(capPorId(d)?.titulo ?? d)).join(", ")}</div>` : ""}
    <div class="rodape"><span class="esf">${num(c.esforco.min)}–${num(c.esforco.max)} sem-dev</span>${selo}</div>
  </div>`;
}

function linhaDoTempo(cal) {
  const ids = Object.keys(cal).filter((id) => cal[id].itens.length);
  if (!ids.length) return "";
  const ini = new Date(`${rm().config.inicio}T12:00:00`);
  const total = Math.max(...ids.map((id) => (cal[id].fimMax - ini) / (7 * 864e5)), 1);
  const pct = (d) => ((d - ini) / (7 * 864e5) / total) * 100;
  return `<div class="cartao linha-tempo"><h3>Linha do tempo</h3><p class="meta">Barra cheia: cenário otimista (esforço mínimo). Tracejado: até o esforço máximo. Fases em sequência.</p>
    ${ids.map((id) => { const k = cal[id]; return `<div class="lt-linha"><span><b>${esc(nomeFase(id))}</b> <span class="meta">${num(k.semMin, 0)}–${num(k.semMax, 0)} sem</span></span>
      <div class="lt-trilho ${id === "mvp" ? "mvp" : ""}"><span class="max" style="left:${pct(k.inicioMin)}%;width:${Math.max(pct(k.fimMax) - pct(k.inicioMin), .5)}%"></span>
      <span class="min" style="left:${pct(k.inicioMin)}%;width:${Math.max(pct(k.fimMin) - pct(k.inicioMin), .5)}%"></span></div></div>`; }).join("")}
    <div class="lt-eixo"><div></div><div><span>${dataBR(ini)}</span><span>${dataBR(somaSemanas(ini, total / 2))}</span><span>${dataBR(somaSemanas(ini, total))}</span></div></div></div>`;
}

function ligarArraste() {
  document.querySelectorAll(".item").forEach((el) => {
    el.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/plain", el.dataset.id); e.dataTransfer.effectAllowed = "move"; el.classList.add("arrastando"); });
    el.addEventListener("dragend", () => el.classList.remove("arrastando"));
    el.addEventListener("click", () => abrirCap(el.dataset.id));
  });
  document.querySelectorAll(".coluna").forEach((col) => {
    col.addEventListener("dragover", (e) => { e.preventDefault(); col.classList.add("sobre"); });
    col.addEventListener("dragleave", (e) => { if (!col.contains(e.relatedTarget)) col.classList.remove("sobre"); });
    col.addEventListener("drop", (e) => { e.preventDefault(); col.classList.remove("sobre"); mover(e.dataTransfer.getData("text/plain"), col.dataset.fase); });
  });
}

async function mover(id, fase) {
  if (!id || faseDe(id) === fase) return;
  if (fase === NAO) delete rm().alocacao[id]; else rm().alocacao[id] = fase;
  render();
  await salvar("roadmap");
}

// ---------- decisões ----------
function vDecisoes() {
  const D = S.dados.decisoes;
  const abertas = D.propostas.filter((p) => p.status === "aberta");
  const respondidas = D.propostas.filter((p) => p.status !== "aberta");
  $("#vista").innerHTML = `
  <h2 style="margin-top:0">Propostas esperando resposta</h2>
  ${abertas.length ? `<div class="grade g2">${abertas.map((p) => `<div class="cartao"><h3>${esc(p.id)} · ${esc(p.pergunta)}</h3>
    ${p.opcoes.map((o, i) => `<label class="opcao ${i === p.recomendacao ? "recomendada" : ""}"><input type="radio" name="op-${esc(p.id)}" value="${i}" ${i === p.recomendacao ? "checked" : ""}>
      <span>${esc(o)}${i === p.recomendacao ? ' <span class="tag roxo">recomendado</span>' : ""}</span></label>`).join("")}
    <p class="meta" style="margin-top:8px">${esc(p.motivo)}</p>
    <div style="margin-top:10px;display:flex;gap:8px"><input class="busca" style="flex:1" placeholder="Observação (opcional)" data-obs="${esc(p.id)}"><button class="btn prim" data-responder="${esc(p.id)}">Decidir</button></div>
  </div>`).join("")}</div>` : '<p class="vazio">Nenhuma proposta aberta.</p>'}
  <h2>O que decidimos</h2>
  <table><tr><th>Data</th><th>Tema</th><th>Decisão</th><th>Motivo</th></tr>
  ${[...D.decisoes].reverse().map((d) => `<tr><td class="mono">${esc(d.data)}</td><td><b>${esc(d.tema)}</b></td><td>${esc(d.texto)}</td><td class="meta">${esc(d.motivo)}</td></tr>`).join("")}</table>
  ${respondidas.length ? `<h2>Propostas respondidas</h2><table><tr><th>Pergunta</th><th>Escolha</th></tr>${respondidas.map((p) => `<tr><td>${esc(p.pergunta)}</td><td>${esc(p.opcoes[p.escolha])}${p.escolha !== p.recomendacao ? ' <span class="tag alerta">diferente da recomendação</span>' : ""}</td></tr>`).join("")}</table>` : ""}
  <h2>Pendências com outros times</h2>
  <table><tr><th>Pendência</th><th>Pergunta</th><th>Quem responde</th><th>Trava</th></tr>
  ${S.dados.pendencias.itens.map((p) => `<tr><td><b>${esc(p.id)}</b></td><td>${esc(p.pergunta)}</td><td class="meta">${esc(p.quem)}</td>
    <td><div class="tags">${p.trava.map((id) => `<a href="#" class="tag ${faseDe(id) === "mvp" ? "crit" : ""}" data-cap="${esc(id)}">${esc(capPorId(id)?.titulo ?? id)}</a>`).join("")}</div></td></tr>`).join("")}</table>`;
}

async function responder(id) {
  const D = S.dados.decisoes;
  const p = D.propostas.find((x) => x.id === id);
  const escolha = Number(document.querySelector(`input[name="op-${CSS.escape(id)}"]:checked`)?.value);
  const obs = document.querySelector(`[data-obs="${CSS.escape(id)}"]`)?.value.trim();
  p.status = "respondida"; p.escolha = escolha;
  D.decisoes.push({ id: `D${String(D.decisoes.length + 1).padStart(2, "0")}`, data: new Date().toISOString().slice(0, 10), tema: p.pergunta, texto: p.opcoes[escolha], motivo: obs || p.motivo, proposta: p.id });
  render();
  await salvar("decisoes");
}

// ---------- estudos ----------
function tagStatus(s) {
  const c = { feito: "ok", pronto: "roxo", rodando: "roxo", bloqueado: "crit", ideia: "" }[s] ?? "";
  return `<span class="tag ${c}">${esc(s)}</span>`;
}
function vEstudos() {
  const E = S.dados.estudos;
  $("#vista").innerHTML = `
  <p class="meta" style="margin-bottom:12px">${esc(E.sobre)}</p>
  <table><tr><th>Estudo</th><th>Status</th><th>Modelo</th><th>Objetivo</th><th>Entrega</th><th>Resultado</th></tr>
  ${E.itens.map((e, i) => `<tr><td><b>${esc(e.id)}</b> ${esc(e.titulo)}${e.depende ? `<div class="meta">depende de ${esc(e.depende.join(", "))}</div>` : ""}</td>
    <td><select class="busca" style="min-width:0" data-estudo="${i}">${["ideia", "pronto", "rodando", "feito", "bloqueado"].map((s) => `<option ${e.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></td>
    <td>${esc(e.modelo)}</td><td>${esc(e.objetivo)}</td><td class="meta mono" style="font-size:11px">${esc(e.entrega)}</td><td class="meta">${esc(e.resultado) || "—"}</td></tr>`).join("")}</table>`;
}

// ---------- gaveta da capacidade ----------
function abrirCap(id) { S.gaveta = { tipo: "cap", id }; renderGaveta(); }
function fecharGaveta() { S.gaveta = null; renderGaveta(); }

function renderGaveta() {
  const g = $("#gaveta"), fundo = $("#fundo");
  if (!S.gaveta) { g.hidden = true; fundo.hidden = true; return; }
  g.hidden = false; fundo.hidden = false;
  if (S.gaveta.tipo === "nova") return gavetaNova(g);
  if (S.gaveta.tipo === "bench") return gavetaBench(g);
  const c = capPorId(S.gaveta.id);
  if (!c) return fecharGaveta();
  const f = faseDe(c.id), rec = c.recomendacao ?? {};
  const quebradas = depsQuebradas(c);
  const usadoPor = caps().filter((x) => (x.depende ?? []).includes(c.id));
  const nota = rm().notas[c.id] ?? "";
  g.innerHTML = `<button class="btn leve fechar" data-acao="fechar">Fechar</button>
    <div class="tags">${tagLado(c.lado)}<span class="tag">${esc(c.modulo)}</span><span class="tag">${esc(c.origem)}</span></div>
    <h2>${esc(c.titulo)}</h2><p>${esc(c.descricao)}</p>
    ${quebradas.length ? `<div class="aviso" style="margin-top:12px">Depende de item em fase posterior: ${quebradas.map((d) => esc(capPorId(d)?.titulo ?? d)).join(", ")}.</div>` : ""}
    <div class="sec rec"><b>Recomendação: ${esc(nomeFase(rec.fase ?? NAO))}</b> · confiança ${esc(rec.confianca ?? "—")}<br>${esc(rec.motivo ?? "")}</div>
    <div class="sec form">
      <div class="duas"><label>Fase<select data-campo-cap="fase">${[NAO, ...fases().map((x) => x.id)].map((id) => `<option value="${esc(id)}" ${id === f ? "selected" : ""}>${esc(nomeFase(id))}</option>`).join("")}</select></label>
        <label>Lado<select data-campo-cap="lado">${["admin", "cliente", "ambos", "plataforma"].map((l) => `<option ${l === c.lado ? "selected" : ""}>${l}</option>`).join("")}</select></label></div>
      <div class="duas"><label>Esforço mínimo (sem-dev)<input type="number" min="0" step="0.5" value="${esc(c.esforco.min)}" data-campo-cap="min"></label>
        <label>Esforço máximo (sem-dev)<input type="number" min="0" step="0.5" value="${esc(c.esforco.max)}" data-campo-cap="max"></label></div>
      <p class="meta">Com as premissas atuais: ${num(semanas(c.esforco.min))}–${num(semanas(c.esforco.max))} semanas de calendário.</p>
      <label>Nota do time<textarea data-campo-cap="nota" placeholder="Por que ficou nesta fase, o que falta saber…">${esc(nota)}</textarea></label>
    </div>
    <div class="sec"><h3>Como o mercado resolve</h3><p>${esc(c.mercado) || '<span class="vazio">A estudar.</span>'}</p></div>
    <div class="sec"><h3>No nosso contexto</h3><p>${esc(c.contexto) || '<span class="vazio">—</span>'}</p></div>
    <div class="sec"><h3>Problemas que resolve</h3>${c.problemas.length ? `<ul class="lista-simples">${c.problemas.map((p) => `<li>${esc(probs().find((x) => x.id === p)?.titulo ?? p)}</li>`).join("")}</ul>` : '<p class="vazio">Nenhum ligado.</p>'}</div>
    <div class="sec"><h3>Depende de</h3>${(c.depende ?? []).length ? `<div class="tags">${c.depende.map((d) => `<a href="#" class="tag ${quebradas.includes(d) ? "alerta" : ""}" data-cap="${esc(d)}">${esc(capPorId(d)?.titulo ?? d)} · ${esc(nomeFase(faseDe(d)))}</a>`).join("")}</div>` : '<p class="vazio">Nada.</p>'}</div>
    <div class="sec"><h3>É pré-requisito de</h3>${usadoPor.length ? `<div class="tags">${usadoPor.map((x) => `<a href="#" class="tag" data-cap="${esc(x.id)}">${esc(x.titulo)}</a>`).join("")}</div>` : '<p class="vazio">Nada.</p>'}</div>
    <div class="sec"><h3>Pendências que travam</h3>${(() => { const ps = S.dados.pendencias.itens.filter((p) => p.trava.includes(c.id)); return ps.length ? `<ul class="lista-simples">${ps.map((p) => `<li><b>${esc(p.id)}</b>: ${esc(p.pergunta)}</li>`).join("")}</ul>` : '<p class="vazio">Nenhuma.</p>'; })()}</div>`;
}

function gavetaBench(g) {
  const r = S.dados.referencias.itens.find((x) => x.id === S.gaveta.ref);
  const t = S.dados.referencias.temas.find((x) => x.id === S.gaveta.tema);
  const n = r.notas?.[t.id];
  g.innerHTML = `<button class="btn leve fechar" data-acao="fechar">Fechar</button>
    <div class="tags"><span class="tag">${esc(r.tipo)}</span><span class="tag">rodada ${esc(r.rodada)}</span></div>
    <h2>${esc(r.nome)} · ${esc(t.nome)}</h2><p class="meta">${esc(t.pergunta)}</p>
    <div class="sec">${n ? `<p><span class="nivel ${esc(n.nivel)}">${esc(n.nivel)}</span> ${n.hipotese ? '<span class="tag alerta">hipótese, sem evidência ainda</span>' : ""}</p><p style="margin-top:8px">${esc(n.texto)}</p>${n.evidencia ? `<p class="meta mono" style="margin-top:8px">${esc(n.evidencia)}</p>` : ""}` : '<p class="vazio">Ainda não estudado.</p>'}</div>
    <div class="sec"><h3>Sobre</h3><p>${esc(r.resumo)}</p>${r.url ? `<p style="margin-top:6px"><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url)}</a></p>` : ""}</div>`;
}

function gavetaNova(g) {
  g.innerHTML = `<button class="btn leve fechar" data-acao="fechar">Fechar</button><h2>Nova capacidade</h2>
    <form class="form" id="form-nova">
      <label>Título<input name="titulo" required></label>
      <label>Descrição<textarea name="descricao"></textarea></label>
      <div class="duas"><label>Módulo<select name="modulo">${S.dados.capacidades.modulos.map((m) => `<option>${esc(m)}</option>`).join("")}</select></label>
        <label>Lado<select name="lado"><option>admin</option><option>cliente</option><option>ambos</option><option>plataforma</option></select></label></div>
      <div class="duas"><label>Esforço mínimo (sem-dev)<input name="min" type="number" step="0.5" min="0" value="1"></label><label>Esforço máximo<input name="max" type="number" step="0.5" min="0" value="2"></label></div>
      <label>Problemas que resolve<select name="problemas" multiple size="6">${probs().map((p) => `<option value="${esc(p.id)}">${esc(p.titulo)}</option>`).join("")}</select></label>
      <button class="btn prim" type="submit">Criar</button>
    </form>`;
  $("#form-nova").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const titulo = fd.get("titulo").trim();
    let id = titulo.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "capacidade";
    while (capPorId(id)) id += "-2";
    caps().push({ id, titulo, modulo: fd.get("modulo"), lado: fd.get("lado"), descricao: fd.get("descricao"), problemas: fd.getAll("problemas"),
      esforco: { min: Number(fd.get("min")), max: Number(fd.get("max")) }, depende: [],
      recomendacao: { fase: null, confianca: "baixa", motivo: "Criada no painel; ainda sem recomendação dos estudos." },
      mercado: "", contexto: "", origem: `Painel · ${new Date().toLocaleDateString("pt-BR")}`, refs: [] });
    S.gaveta = { tipo: "cap", id };
    render();
    await salvar("capacidades");
  });
}

// ---------- eventos ----------
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-cap],[data-acao],[data-lado],[data-responder],[data-remover],.cel");
  if (!t) return;
  if (t.dataset.cap) { e.preventDefault(); return abrirCap(t.dataset.cap); }
  if (t.dataset.lado) { S.filtros.lado = t.dataset.lado; return render(); }
  if (t.dataset.responder) return responder(t.dataset.responder);
  if (t.classList.contains("cel")) { S.gaveta = { tipo: "bench", ref: t.dataset.ref, tema: t.dataset.tema }; return renderGaveta(); }
  if (t.dataset.remover) {
    const f = fases().find((x) => x.id === t.dataset.remover);
    if (!confirm(`Remover a fase "${f.nome}"? As capacidades dela voltam para Não classificado.`)) return;
    rm().fases = fases().filter((x) => x.id !== f.id);
    for (const [k, v] of Object.entries(rm().alocacao)) if (v === f.id) delete rm().alocacao[k];
    render(); return salvar("roadmap");
  }
  const a = t.dataset.acao;
  if (a === "fechar") return fecharGaveta();
  if (a === "nova-cap") { S.gaveta = { tipo: "nova" }; return renderGaveta(); }
  if (a === "nova-fase") {
    const nome = prompt("Nome da nova fase:");
    if (!nome) return;
    const objetivo = prompt("Objetivo da fase (opcional):") ?? "";
    const id = `fase-${Date.now().toString(36)}`;
    const pos = fases().findIndex((x) => x.id === "depois");
    fases().splice(pos < 0 ? fases().length : pos, 0, { id, nome, objetivo });
    render(); return salvar("roadmap");
  }
  if (a === "recomendar") {
    const n = caps().filter((c) => faseDe(c.id) === NAO && c.recomendacao?.fase).length;
    if (!n) return alert("Todas as capacidades com recomendação já estão classificadas.");
    if (!confirm(`Colocar ${n} capacidades não classificadas na fase recomendada? As que você já classificou não mudam.`)) return;
    for (const c of caps()) if (faseDe(c.id) === NAO && c.recomendacao?.fase && fases().some((f) => f.id === c.recomendacao.fase)) rm().alocacao[c.id] = c.recomendacao.fase;
    render(); return salvar("roadmap");
  }
  if (a === "limpar") {
    if (!confirm("Voltar todas as capacidades para Não classificado?")) return;
    rm().alocacao = {};
    render(); return salvar("roadmap");
  }
});

document.addEventListener("dblclick", async (e) => {
  const t = e.target.closest("[data-renomear]");
  if (!t || t.dataset.renomear === NAO) return;
  const f = fases().find((x) => x.id === t.dataset.renomear);
  const nome = prompt("Nome da fase:", f.nome);
  if (!nome) return;
  const objetivo = prompt("Objetivo da fase:", f.objetivo ?? "");
  f.nome = nome; if (objetivo !== null) f.objetivo = objetivo;
  render(); await salvar("roadmap");
});

document.addEventListener("change", async (e) => {
  const t = e.target;
  if (t.dataset.conf) { rm().config[t.dataset.conf] = t.type === "number" ? Number(t.value) : t.value; render(); return salvar("roadmap"); }
  if (t.dataset.time) { rm().config.time[Number(t.dataset.time)][t.dataset.campo] = Number(t.value); render(); return salvar("roadmap"); }
  if (t.dataset.filtro === "modulo") { S.filtros.modulo = t.value; return render(); }
  if (t.dataset.estudo) { S.dados.estudos.itens[Number(t.dataset.estudo)].status = t.value; render(); return salvar("estudos"); }
  if (t.dataset.campoCap) {
    const c = capPorId(S.gaveta.id), campo = t.dataset.campoCap;
    if (campo === "fase") return mover(c.id, t.value);
    if (campo === "nota") { if (t.value.trim()) rm().notas[c.id] = t.value.trim(); else delete rm().notas[c.id]; return salvar("roadmap"); }
    if (campo === "min" || campo === "max") c.esforco[campo] = Number(t.value);
    if (campo === "lado") c.lado = t.value;
    render(); return salvar("capacidades");
  }
});

document.addEventListener("input", (e) => {
  if (e.target.dataset.filtro === "texto") {
    S.filtros.texto = e.target.value;
    clearTimeout(S.tBusca);
    S.tBusca = setTimeout(() => { render(); const i = $('[data-filtro="texto"]'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 200);
  }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && S.gaveta) fecharGaveta(); });
$("#fundo").addEventListener("click", fecharGaveta);
window.addEventListener("hashchange", () => { S.vista = location.hash.slice(1) || "visao"; S.gaveta = null; render(); window.scrollTo(0, 0); });

// Recarrega quando um agente (ou outra aba) grava em dados/.
function ouvir() {
  const ev = new EventSource("/api/eventos");
  const sync = $("#sync");
  ev.onopen = () => { sync.textContent = "ao vivo"; sync.className = "sync on"; };
  ev.onerror = () => { sync.textContent = "servidor fora do ar"; sync.className = "sync off"; };
  ev.onmessage = async () => {
    if (S.gravando) return;
    const editando = document.activeElement?.matches("input,textarea,select");
    if (editando) return;
    await carregar(); render();
  };
}

(async () => {
  S.vista = location.hash.slice(1) || "visao";
  try { await carregar(); } catch { $("#vista").innerHTML = '<p class="aviso">Não consegui ler os dados. O servidor está rodando? <code>node painel/server.mjs</code></p>'; return; }
  render();
  ouvir();
})();
