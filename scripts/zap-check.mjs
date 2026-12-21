// Gate do ZAP baseline: falha se o relatorio JSON tiver alerta HIGH.
// Uso: node scripts/zap-check.mjs report_json.json
// Alertas ignorados pelas regras (.zap/rules.tsv) nao entram como
// HIGH no relatorio; qualquer HIGH restante reprova o workflow.
import { readFileSync } from "node:fs";

const caminho = process.argv[2] || "report_json.json";
let relatorio;
try {
  relatorio = JSON.parse(readFileSync(caminho, "utf8"));
} catch (erro) {
  console.error(`zap-check: nao leu ${caminho}: ${erro.message}`);
  process.exit(1);
}

const sites = Array.isArray(relatorio.site) ? relatorio.site : [relatorio];
const altos = [];
let total = 0;
for (const site of sites) {
  for (const alerta of site?.alerts || []) {
    total += 1;
    const risco = String(alerta.riskdesc || alerta.risk || "").toLowerCase();
    if (risco.startsWith("high") || risco === "3") {
      altos.push(`${alerta.pluginid || "?"} ${alerta.name || alerta.alert || "sem nome"}`);
    }
  }
}

console.log(`zap-check: ${total} alertas no relatorio, ${altos.length} HIGH`);
if (altos.length) {
  for (const a of altos) console.error(`HIGH: ${a}`);
  process.exit(1);
}
console.log("zap-check OK: nenhum alerta HIGH");
