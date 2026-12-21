import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
const arquivos = ["src/main.js", "src/server.mjs", "src/lib/pauta.js",
  ...readdirSync("scripts").filter((f) => f.endsWith(".mjs")).map((f) => `scripts/${f}`),
  ...readdirSync("tests").filter((f) => f.endsWith(".js")).map((f) => `tests/${f}`)];
for (const a of arquivos) execFileSync(process.execPath, ["--check", a]);
const main = readFileSync("src/main.js", "utf8");
if (/\.innerHTML\s*=/.test(main)) { console.error("innerHTML proibido na UI"); process.exit(1); }
if (/eval\(|new Function/.test(main)) { console.error("eval proibido"); process.exit(1); }
console.log(`lint OK: ${arquivos.length} arquivos, sem innerHTML nem eval`);
