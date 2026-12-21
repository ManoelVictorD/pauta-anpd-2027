import test from "node:test";
import assert from "node:assert/strict";
import {
  CIRCUITOS_SEMENTE, FONTE, alertas, deduplicarTarefas, derivarObrigacoes,
  diasEntre, exportarCsv, formatarData, hashTexto, prontidao,
  registrarEvento, urgencia, validarItem, validarPerfil, validarTarefa,
  verificarTrilha,
} from "../src/lib/pauta.js";

const perfilBase = { setor: "geral", dadosSensiveis: false, usaIA: false, dadosCriancas: false, compartilhaDados: false };

test("fonte registra seis circuitos e 17 ações sem inventar tema", () => {
  assert.equal(FONTE.circuitosAbertos, 6);
  assert.equal(FONTE.acoesAgenda, 17);
  assert.equal(CIRCUITOS_SEMENTE.length, 6);
  assert.equal(CIRCUITOS_SEMENTE.filter((i) => i.temaConfirmado).length, 2);
  assert.equal(CIRCUITOS_SEMENTE.filter((i) => !i.temaConfirmado).length, 4);
});

test("diasEntre e urgência nas fronteiras", () => {
  assert.equal(diasEntre("2026-12-21", "2027-01-13"), 23);
  assert.equal(urgencia("2027-01-13", "2027-01-13").nivel, "critica");
  assert.equal(urgencia("2027-01-12", "2027-01-13").nivel, "encerrado");
  assert.equal(urgencia("2027-02-01", "2027-01-13").nivel, "alta");
  assert.equal(urgencia("2027-03-01", "2027-01-13").nivel, "normal");
  assert.throws(() => diasEntre("21/12/2026", "2027-01-13"), /data_invalida/);
});

test("perfil com dados sensíveis eleva o guia de anonimização", () => {
  const obs = derivarObrigacoes(
    { ...perfilBase, setor: "saude", dadosSensiveis: true, compartilhaDados: true },
    CIRCUITOS_SEMENTE, "2026-12-21");
  const guia = obs.find((o) => o.itemId === "guia-anonimizacao");
  assert.equal(guia.relevancia, "alta");
  assert.equal(guia.prazoConfirmado, false);
  assert.ok(obs.every((o) => o.responsavelSugerido.length > 0));
});

test("circuito sem tema confirmado nunca vira relevância alta", () => {
  const obs = derivarObrigacoes(
    { setor: "tecnologia", dadosSensiveis: true, usaIA: true, dadosCriancas: true, compartilhaDados: true },
    CIRCUITOS_SEMENTE, "2026-12-21");
  for (const o of obs.filter((x) => !x.temaConfirmado)) assert.notEqual(o.relevancia, "alta");
});

test("validações rejeitam entrada hostil ou incompleta", () => {
  assert.throws(() => validarPerfil({ setor: "x" }), /setor_invalido/);
  assert.throws(() => validarPerfil(null), /perfil_invalido/);
  assert.throws(() => validarItem({ titulo: "ab", encerraEm: "2027-01-13" }), /titulo_invalido/);
  assert.throws(() => validarItem({ titulo: "Tema válido", encerraEm: "amanhã" }), /prazo_invalido/);
  assert.throws(() => validarTarefa({ titulo: "Tarefa válida", prazo: "13/01/2027" }), /prazo_invalido/);
  const item = validarItem({ titulo: "Consulta confirmada", encerraEm: "2027-01-10", perfis: ["saude", "invalido"] });
  assert.deepEqual(item.perfis, ["saude"]);
});

test("alertas, prontidão e deduplicação", () => {
  const tarefas = [
    { id: "1", titulo: "A", prazo: "2026-12-20", responsavel: null, status: "aberta", itemId: "agenda-2027-2028" },
    { id: "2", titulo: "B", prazo: "2026-12-25", responsavel: "DPO", status: "aberta", itemId: null },
    { id: "3", titulo: "C", prazo: "2026-12-20", responsavel: "DPO", status: "concluida", itemId: "guia-anonimizacao" },
  ];
  const tipos = alertas(tarefas, "2026-12-21").map((a) => a.tipo);
  assert.ok(tipos.includes("vencida"));
  assert.ok(tipos.includes("vence-em-7-dias"));
  assert.ok(tipos.includes("sem-responsavel"));
  const p = prontidao(tarefas, [{ itemId: "agenda-2027-2028", relevancia: "alta" }]);
  assert.equal(p.percentual, 33);
  assert.equal(p.altasCobertas, 1);
  assert.equal(deduplicarTarefas([tarefas[0], { ...tarefas[0], id: "9" }]).length, 1);
});

test("trilha encadeada detecta adulteração", () => {
  let trilha = registrarEvento([], { em: "2026-12-21T00:00:00Z", ator: "dpo", acao: "criou", detalhe: "tarefa" });
  trilha = registrarEvento(trilha, { em: "2026-12-21T01:00:00Z", ator: "dpo", acao: "concluiu", detalhe: "tarefa" });
  assert.equal(verificarTrilha(trilha), true);
  const adulterada = trilha.map((r, i) => (i === 0 ? { ...r, detalhe: "outro" } : r));
  assert.equal(verificarTrilha(adulterada), false);
  assert.notEqual(hashTexto("a"), hashTexto("b"));
});

test("CSV neutraliza fórmula e formata data", () => {
  const csv = exportarCsv([{ itemId: "x", titulo: "=2+2", relevancia: "alta", prazo: "2027-01-13",
    prazoConfirmado: false, urgencia: "alta", responsavelSugerido: "DPO", acao: 'dizer "oi"' }]);
  assert.ok(csv.includes("'=2+2"));
  assert.ok(csv.includes('""oi""'));
  assert.equal(formatarData("2027-01-13"), "13/01/2027");
  assert.equal(formatarData(""), "data a confirmar");
});
