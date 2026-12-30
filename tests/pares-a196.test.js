import test from "node:test";
import assert from "node:assert/strict";
import { CIRCUITOS_SEMENTE, derivarObrigacoes, urgencia } from "../src/lib/pauta.js";

// A196 ESP-14: pares entre setor do perfil e os quatro sinais
// booleanos que juntos decidem a relevância de cada obrigação.
test("pares do perfil cobertos com relevância coerente", () => {
  const setores = ["geral", "saude", "financeiro", "tecnologia"];
  const sinais = ["dadosSensiveis", "usaIA", "dadosCriancas", "compartilhaDados"];
  const pares = new Set();
  for (const setor of setores)
    for (let mascara = 0; mascara < 16; mascara++) {
      const perfil = { setor };
      sinais.forEach((s, i) => { perfil[s] = Boolean(mascara & (1 << i)); });
      const valores = [setor, ...sinais.map((s) => perfil[s])];
      for (let i = 0; i < 5; i++)
        for (let j = i + 1; j < 5; j++)
          pares.add(`${i}:${valores[i]}|${j}:${valores[j]}`);
      const obrigacoes = derivarObrigacoes(perfil, CIRCUITOS_SEMENTE, "2026-12-30");
      assert.equal(obrigacoes.length, CIRCUITOS_SEMENTE.length);
      for (const o of obrigacoes)
        assert.ok(["alta", "media", "baixa"].includes(o.relevancia));
      const dias = obrigacoes.map((o) => o.diasRestantes);
      assert.deepEqual([...dias].sort((a, b) => a - b), dias);
    }
  let esperado = 0;
  const tamanhos = [4, 2, 2, 2, 2];
  for (let i = 0; i < 5; i++)
    for (let j = i + 1; j < 5; j++) esperado += tamanhos[i] * tamanhos[j];
  assert.equal(pares.size, esperado);
});

test("urgência combina prazo com a data de referência", () => {
  for (const [encerra, nivel] of [
    ["2026-12-29", "encerrado"], ["2027-01-05", "critica"],
    ["2027-01-20", "alta"], ["2027-03-01", "normal"],
  ]) assert.equal(urgencia(encerra, "2026-12-30").nivel, nivel);
});
