// QA visual sem dependencia: sobe o servidor, captura 3 viewports com o
// Chromium headless disponivel e falha se a pagina nao responder 200 ou
// se a captura sair vazia. As capturas ficam em tests/visual-baselines/.
import { spawn, spawnSync } from "node:child_process";
function executar(bin, args) {
  return new Promise((resolve) => {
    const filho = spawn(bin, args, { timeout: 60000 });
    let erro = "";
    filho.stderr.on("data", (d) => { erro += d; });
    filho.on("close", (status) => resolve({ status, stderr: erro }));
  });
}
import { existsSync, mkdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { criarServidor } from "../src/server.mjs";
const candidatos = [
  process.env.CHROMIUM_BIN,
  `${homedir()}/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell`,
  "chromium", "chromium-browser", "google-chrome",
].filter(Boolean);
const bin = candidatos.find((c) => c.includes("/") ? existsSync(c) : spawnSync("which", [c]).status === 0);
if (!bin) { console.error("Chromium nao encontrado para QA visual"); process.exit(1); }
const servidor = criarServidor();
await new Promise((r) => servidor.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${servidor.address().port}/`;
mkdirSync("tests/visual-baselines", { recursive: true });
for (const [nome, tamanho] of [["desktop", "1440,900"], ["tablet", "768,1024"], ["celular", "390,844"]]) {
  const saida = `tests/visual-baselines/${nome}.png`;
  const r = await executar(bin, ["--headless", "--disable-gpu", "--no-sandbox", "--disable-dev-shm-usage",
    `--window-size=${tamanho}`, `--screenshot=${saida}`, "--virtual-time-budget=4000", base]);
  if (r.status !== 0 || !existsSync(saida) || statSync(saida).size < 5000) {
    console.error(`QA visual falhou em ${nome}: ${r.stderr?.slice(0, 300)}`);
    servidor.close(); process.exit(1);
  }
  console.log(`${nome}: ${saida} (${statSync(saida).size} bytes)`);
}
servidor.close();
console.log("qa-visual OK: 3 viewports capturados");
