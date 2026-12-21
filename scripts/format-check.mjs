// Format-check sem corrida de sistema de arquivos (CodeQL
// js/file-system-race, alerta 1): a entrada do diretorio ja diz se e
// pasta (Dirent), sem stat separado, e o arquivo e lido pelo descritor
// aberto uma unica vez, nunca checado pelo nome antes do uso.
import { closeSync, openSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
let arquivos = 0; const problemas = [];
function andar(dir) {
  for (const entrada of readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", "dist", ".git"].includes(entrada.name)) continue;
    const caminho = join(dir, entrada.name);
    if (entrada.isDirectory()) andar(caminho);
    else if (/\.(md|js|mjs|html|css|json|yml|yaml|txt|xml|webmanifest)$/.test(entrada.name)) {
      arquivos += 1;
      const fd = openSync(caminho, "r");
      let texto;
      try { texto = readFileSync(fd, "utf8"); } finally { closeSync(fd); }
      if (texto.includes("\u2014")) problemas.push(`${caminho}: travessao`);
      if (/[ \t]+\n/.test(texto)) problemas.push(`${caminho}: espaco no fim de linha`);
      if (texto.length && !texto.endsWith("\n")) problemas.push(`${caminho}: sem quebra final`);
    }
  }
}
andar(".");
if (problemas.length) { console.error(problemas.join("\n")); process.exit(1); }
console.log(`format-check OK: ${arquivos} arquivos`);
