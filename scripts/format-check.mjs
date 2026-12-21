import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
let arquivos = 0; const problemas = [];
function andar(dir) {
  for (const nome of readdirSync(dir)) {
    if (["node_modules", "dist", ".git"].includes(nome)) continue;
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) andar(caminho);
    else if (/\.(md|js|mjs|html|css|json|yml|txt|xml|webmanifest)$/.test(nome)) {
      arquivos += 1;
      const texto = readFileSync(caminho, "utf8");
      if (texto.includes("\u2014")) problemas.push(`${caminho}: travessao`);
      if (/[ \t]+\n/.test(texto)) problemas.push(`${caminho}: espaco no fim de linha`);
      if (texto.length && !texto.endsWith("\n")) problemas.push(`${caminho}: sem quebra final`);
    }
  }
}
andar(".");
if (problemas.length) { console.error(problemas.join("\n")); process.exit(1); }
console.log(`format-check OK: ${arquivos} arquivos`);
