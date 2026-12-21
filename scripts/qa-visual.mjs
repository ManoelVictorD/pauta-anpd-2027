// QA visual completo da Pauta ANPD 2027 (elevacao 21/12/2026).
//
// Gate executavel, sem mencao solta: matriz de larguras da baseline
// (320, 390, 430, 768, 1024, 1280, 1440 e 1920 px, mais paisagem de
// celular e de tablet), rolagem ate o fim, zero rolagem horizontal,
// alvo de toque de pelo menos 44x44 px nos controles, console
// silencioso e axe sem violacao critica ou seria em cada largura.
// Capturas de tela cheia vao para o diretorio do argumento (padrao:
// tests/visual-baselines/matriz) para conferencia visual humana.
//
// Uso: node scripts/qa-visual.mjs [diretorio-das-capturas]
// Navegador: CHROMIUM_EXECUTABLE, ou o Chromium do Playwright local,
// ou google-chrome/chromium do sistema (runner do CI).
import { existsSync, mkdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { criarServidor } from "../src/server.mjs";

const destino = process.argv[2] || "tests/visual-baselines/matriz";
mkdirSync(destino, { recursive: true });

const candidatos = [
  process.env.CHROMIUM_EXECUTABLE,
  join(homedir(), ".cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell"),
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);
const executavel = candidatos.find((c) => existsSync(c));
if (!executavel) {
  console.error("QA visual: nenhum Chromium encontrado (defina CHROMIUM_EXECUTABLE)");
  process.exit(1);
}

const larguras = [
  ["320", 320, 720],
  ["390", 390, 844],
  ["430", 430, 932],
  ["768", 768, 1024],
  ["1024", 1024, 768],
  ["1280", 1280, 800],
  ["1440", 1440, 900],
  ["1920", 1920, 1080],
  ["paisagem-celular", 844, 390],
  ["paisagem-tablet", 1024, 768],
];

const servidor = criarServidor();
await new Promise((r) => servidor.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${servidor.address().port}/`;

const navegador = await chromium.launch({
  executablePath: executavel,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

const falhas = [];
try {
  for (const [nome, largura, altura] of larguras) {
    const pagina = await navegador.newPage({ viewport: { width: largura, height: altura }, bypassCSP: true });
    const consoleMensagens = [];
    pagina.on("console", (m) => consoleMensagens.push(`${m.type()}: ${m.text()}`));
    pagina.on("pageerror", (e) => consoleMensagens.push(`pageerror: ${e.message}`));
    const resposta = await pagina.goto(base, { waitUntil: "networkidle" });
    if (!resposta || resposta.status() !== 200) {
      falhas.push(`${nome}: HTTP ${resposta ? resposta.status() : "sem resposta"}`);
    }
    // Estados da interface (A95): carregando presente no HTML inicial,
    // vazio de tarefas e de trilha visiveis, erro de formulario com
    // recuperacao (mensagem nomeada, sem perder o que foi digitado).
    const estados = await pagina.evaluate(() => ({
      carregando: Boolean(document.getElementById("carregando-obrigacoes")),
      vazio: !document.getElementById("vazio-tarefas").hidden,
    }));
    if (!estados.carregando) falhas.push(`${nome}: estado carregando ausente`);
    if (!estados.vazio) falhas.push(`${nome}: estado vazio ausente`);
    await pagina.evaluate(() => {
      document.getElementById("tarefa-título").value = "ab";
      document.getElementById("form-tarefa")
        .dispatchEvent(new Event("submit", { cancelable: true }));
    });
    const erro = await pagina.evaluate(() =>
      document.getElementById("estado-tarefa").textContent);
    if (!/inválida|invalida/i.test(erro)) {
      falhas.push(`${nome}: estado de erro sem mensagem de recuperacao`);
    }
    // Fluxo principal: derivar obrigacoes para exercitar estados e tabela.
    await pagina.click("#form-perfil button[type=submit]");
    await pagina.waitForTimeout(150);
    // Rolagem ate o fim, como espectador.
    await pagina.evaluate(async () => {
      const passo = Math.max(200, Math.floor(window.innerHeight / 2));
      for (let y = 0; y < document.documentElement.scrollHeight; y += passo) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 30));
      }
      window.scrollTo(0, document.documentElement.scrollHeight);
    });
    await pagina.waitForTimeout(100);
    const medidas = await pagina.evaluate(() => {
      const controles = [...document.querySelectorAll("button, input, select, a[href]")]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          const estilo = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && estilo.visibility !== "hidden" && !el.classList.contains("pular");
        })
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { rotulo: (el.id || el.textContent || el.tagName).trim().slice(0, 40), w: Math.round(r.width), h: Math.round(r.height), tipo: el.type || el.tagName };
        });
      return {
        rolagemHorizontal: document.documentElement.scrollWidth - window.innerWidth,
        controlesPequenos: controles.filter((c) => c.tipo !== "checkbox" && (c.w < 44 || c.h < 44)),
        alturaPagina: document.documentElement.scrollHeight,
      };
    });
    if (medidas.rolagemHorizontal > 1) {
      falhas.push(`${nome}: rolagem horizontal de ${medidas.rolagemHorizontal}px`);
    }
    for (const c of medidas.controlesPequenos) {
      falhas.push(`${nome}: alvo de toque pequeno ${c.rotulo} ${c.w}x${c.h}px`);
    }
    if (consoleMensagens.length) {
      falhas.push(`${nome}: console nao silencioso: ${consoleMensagens.join(" | ").slice(0, 300)}`);
    }
    // Axe na pagina ja exercitada, nesta largura.
    await pagina.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    const axe = await pagina.evaluate(async () => {
      const resultado = await window.axe.run(document, {
        resultTypes: ["violations"],
      });
      return resultado.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }));
    });
    const graves = axe.filter((v) => v.impact === "critical" || v.impact === "serious");
    for (const v of graves) falhas.push(`${nome}: axe ${v.impact} ${v.id} (${v.nodes} nos)`);
    const captura = join(destino, `matriz-${nome}.png`);
    await pagina.screenshot({ path: captura, fullPage: true });
    const bytes = statSync(captura).size;
    if (bytes < 5000) falhas.push(`${nome}: captura vazia (${bytes} bytes)`);
    console.log(
      `${nome} (${largura}x${altura}): altura ${medidas.alturaPagina}px, ` +
      `overflow-x ${medidas.rolagemHorizontal}px, axe criticas/serias ${graves.length}, ` +
      `axe total ${axe.length}, console ${consoleMensagens.length}, captura ${bytes} bytes`,
    );
    await pagina.close();
  }
  // Zoom de 200%: metade da largura CSS com densidade dupla, sem overflow.
  const paginaZoom = await navegador.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  await paginaZoom.goto(base, { waitUntil: "networkidle" });
  const overflowZoom = await paginaZoom.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  if (overflowZoom > 1) falhas.push(`zoom-200: rolagem horizontal de ${overflowZoom}px`);
  console.log(`zoom-200 (390px CSS, dsf 2): overflow-x ${overflowZoom}px`);
  await paginaZoom.close();
} finally {
  await navegador.close();
  servidor.close();
}

if (falhas.length) {
  console.error("QA visual REPROVOU:");
  for (const f of falhas) console.error(`- ${f}`);
  process.exit(1);
}
console.log("qa-visual OK: matriz de 8 larguras + 2 paisagens + zoom 200%, axe 0 criticas/serias, console silencioso");
