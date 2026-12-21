import { CIRCUITOS_SEMENTE, PERFIS, derivarObrigacoes, validarTarefa } from "../src/lib/pauta.js";
let semente = 20261221;
const rnd = () => (semente = (semente * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let i = 0; i < 2000; i += 1) {
  const perfil = {
    setor: PERFIS[Math.floor(rnd() * PERFIS.length)].id,
    dadosSensiveis: rnd() > 0.5, usaIA: rnd() > 0.5,
    dadosCriancas: rnd() > 0.5, compartilhaDados: rnd() > 0.5,
  };
  const obs = derivarObrigacoes(perfil, CIRCUITOS_SEMENTE, "2026-12-21");
  if (obs.length !== 6) throw new Error("contagem");
  for (const o of obs) {
    if (!o.temaConfirmado && o.relevancia === "alta") throw new Error("tema nao confirmado virou alta");
  }
  try { validarTarefa({ titulo: "x".repeat(Math.floor(rnd() * 300)), prazo: "2027-01-13" }); } catch { /* esperado */ }
}
console.log("fuzz OK: 2000 perfis, invariantes mantidas");
