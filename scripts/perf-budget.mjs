import { gzipSync } from "node:zlib";
import { readFileSync } from "node:fs";
const orcamento = { js: 200 * 1024, css: 50 * 1024, html: 60 * 1024 };
const medido = {
  js: gzipSync(readFileSync("src/main.js")).length + gzipSync(readFileSync("src/lib/pauta.js")).length,
  css: gzipSync(readFileSync("src/styles.css")).length,
  html: gzipSync(readFileSync("index.html")).length,
};
for (const [k, v] of Object.entries(medido)) {
  console.log(`${k}: ${v} bytes gzip (orcamento ${orcamento[k]})`);
  if (v > orcamento[k]) process.exit(1);
}
console.log("perf-budget OK");
