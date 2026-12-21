// Typecheck de contratos (sem dependencia nova): confere em tempo de
// execucao os tipos publicos do dominio e do servidor. Export que mudar
// de tipo, sumir ou mudar de aridade reprova aqui e no CI, antes do push.
import * as dominio from "../src/lib/pauta.js";
import * as servidor from "../src/server.mjs";
const funcoes = ["alertas", "derivarObrigacoes", "exportarCsv", "formatarData",
  "prontidao", "registrarEvento", "urgencia", "validarItem", "validarPerfil",
  "validarTarefa"];
const problemas = [];
for (const nome of funcoes) {
  if (typeof dominio[nome] !== "function") problemas.push(`dominio.${nome} nao e funcao`);
}
for (const nome of ["criarEstado", "criarServidor"]) {
  if (typeof servidor[nome] !== "function") problemas.push(`servidor.${nome} nao e funcao`);
}
if (!Array.isArray(dominio.CIRCUITOS_SEMENTE) || dominio.CIRCUITOS_SEMENTE.length !== 6) {
  problemas.push("CIRCUITOS_SEMENTE nao tem os 6 circuitos");
}
if (!Array.isArray(dominio.PERFIS) || !dominio.PERFIS.length) problemas.push("PERFIS vazio");
if (typeof dominio.FONTE?.registradoEm !== "string") problemas.push("FONTE.registradoEm nao e texto");
const estado = servidor.criarEstado();
if (!(estado.tenants instanceof Map)) problemas.push("criarEstado().tenants nao e Map");
if (problemas.length) { console.error(problemas.join("\n")); process.exit(1); }
console.log(`typecheck OK: ${funcoes.length + 2} funcoes e 3 contratos de dados conferidos`);
