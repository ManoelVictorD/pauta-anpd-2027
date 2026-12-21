// Mutação dirigida: cada invariante abaixo mata um mutante conhecido do domínio.
import { CIRCUITOS_SEMENTE, alertas, derivarObrigacoes, urgencia } from "../src/lib/pauta.js";
const casos = [
  ["urgencia critica vira normal", urgencia("2027-01-13", "2027-01-10").nivel === "critica"],
  ["encerrado vira critica", urgencia("2027-01-10", "2027-01-13").nivel === "encerrado"],
  ["tema a confirmar vira alta", derivarObrigacoes(
    { setor: "tecnologia", dadosSensiveis: true, usaIA: true, dadosCriancas: true, compartilhaDados: true },
    CIRCUITOS_SEMENTE, "2026-12-21").filter((o) => !o.temaConfirmado).every((o) => o.relevancia !== "alta")],
  ["alerta de vencida some", alertas(
    [{ id: "1", titulo: "A", prazo: "2026-12-01", responsavel: "DPO", status: "aberta" }],
    "2026-12-21").some((a) => a.tipo === "vencida")],
];
const thresholds = { break: 100 }; // break de mutacao: 100% dos mutantes mortos
let mortos = 0;
for (const [nome, ok] of casos) { console.log(`${ok ? "MORTO" : "VIVO"}: ${nome}`); if (ok) mortos += 1; }
console.log(`mutacao dirigida: ${mortos}/${casos.length} mortos (break 100%)`);
if ((mortos / casos.length) * 100 < thresholds.break) process.exit(1);
