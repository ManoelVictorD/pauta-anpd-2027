import test from "node:test";
import assert from "node:assert/strict";
import { criarServidor } from "../src/server.mjs";

// A196 ESP-11: adulteração de método HTTP nas rotas protegidas.
// Método alternativo, inventado e sobrescrita de método não podem
// executar escrita nem vazar conteúdo de rota de leitura.
async function comServidor(fn) {
  const servidor = criarServidor();
  await new Promise((r) => servidor.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${servidor.address().port}`;
  try { await fn(base); } finally { servidor.close(); }
}
const cab = (role = "admin") => ({
  "x-tenant": "empresa-a196", "x-role": role, "x-actor": "teste",
  "content-type": "application/json",
});

test("escrita não entra por método alternativo nem inventado", async () => {
  await comServidor(async (base) => {
    for (const metodo of ["PUT", "DELETE", "FOO"]) {
      const r = await fetch(`${base}/api/tarefas`, {
        method: metodo, headers: cab(),
        body: JSON.stringify({ itemId: "x", titulo: "invasão", prazo: "2027-01-10" }),
      });
      // 400 é o parser HTTP recusando método inventado antes do handler:
      // também é recusa sem executar, e a lista continua vazia abaixo.
      assert.ok([400, 404, 405].includes(r.status), `${metodo} devolveu ${r.status}`);
    }
    const lista = await (await fetch(`${base}/api/tarefas`, { headers: cab() })).json();
    assert.equal(lista.tarefas.length, 0);
  });
});

test("sobrescrita de método não transforma leitura em escrita", async () => {
  await comServidor(async (base) => {
    const r = await fetch(`${base}/api/itens`, {
      method: "GET",
      headers: { ...cab(), "x-http-method-override": "POST" },
    });
    assert.ok([404, 405].includes(r.status));
    const pauta = await (await fetch(`${base}/api/pauta`, { headers: cab() })).json();
    assert.ok(Array.isArray(pauta.itens));
  });
});

test("leitor não escreve nem com método de escrita válido", async () => {
  await comServidor(async (base) => {
    const r = await fetch(`${base}/api/tarefas`, {
      method: "POST", headers: cab("leitor"),
      body: JSON.stringify({ itemId: "x", titulo: "t", prazo: "2027-01-10" }),
    });
    assert.equal(r.status, 403);
  });
});
