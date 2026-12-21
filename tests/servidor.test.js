import test from "node:test";
import assert from "node:assert/strict";
import { criarServidor } from "../src/server.mjs";

async function comServidor(fn) {
  const servidor = criarServidor();
  await new Promise((r) => servidor.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${servidor.address().port}`;
  try { await fn(base); } finally { servidor.close(); }
}
const cab = (tenant, role = "admin") => ({
  "x-tenant": tenant, "x-role": role, "x-actor": "teste", "content-type": "application/json",
});

test("saúde pública e pauta exigem tenant válido", async () => {
  await comServidor(async (base) => {
    assert.equal((await fetch(`${base}/api/saude`)).status, 200);
    assert.equal((await fetch(`${base}/api/pauta`)).status, 401);
    const r = await fetch(`${base}/api/pauta`, { headers: cab("empresa-a") });
    assert.equal(r.status, 200);
    assert.equal((await r.json()).itens.length, 6);
  });
});

test("isolamento multi-tenant: tarefa de A é 404 para B", async () => {
  await comServidor(async (base) => {
    const criada = await fetch(`${base}/api/tarefas`, {
      method: "POST", headers: cab("empresa-a"),
      body: JSON.stringify({ titulo: "Contribuir na agenda", prazo: "2027-01-13", responsavel: "DPO" }),
    });
    assert.equal(criada.status, 201);
    const tarefa = await criada.json();
    const cruzada = await fetch(`${base}/api/tarefas/${tarefa.id}`, {
      method: "PATCH", headers: cab("empresa-b"), body: JSON.stringify({ status: "concluida" }),
    });
    assert.equal(cruzada.status, 404);
    const listaB = await (await fetch(`${base}/api/tarefas`, { headers: cab("empresa-b") })).json();
    assert.equal(listaB.tarefas.length, 0);
  });
});

test("papel leitor não escreve e duplicada é 409", async () => {
  await comServidor(async (base) => {
    const corpo = JSON.stringify({ titulo: "Revisar anonimização", prazo: "2027-01-13" });
    const leitor = await fetch(`${base}/api/tarefas`, { method: "POST", headers: cab("empresa-a", "leitor"), body: corpo });
    assert.equal(leitor.status, 403);
    assert.equal((await fetch(`${base}/api/tarefas`, { method: "POST", headers: cab("empresa-a"), body: corpo })).status, 201);
    assert.equal((await fetch(`${base}/api/tarefas`, { method: "POST", headers: cab("empresa-a"), body: corpo })).status, 409);
  });
});

test("obrigações, CSV, trilha, exportação e purga só admin", async () => {
  await comServidor(async (base) => {
    const obs = await (await fetch(`${base}/api/obrigacoes?setor=saude&dadosSensiveis=1`, { headers: cab("empresa-a") })).json();
    assert.equal(obs.obrigacoes.length, 6);
    const csv = await fetch(`${base}/api/obrigacoes?formato=csv`, { headers: cab("empresa-a") });
    assert.match(csv.headers.get("content-type"), /text\/csv/);
    await fetch(`${base}/api/tarefas`, { method: "POST", headers: cab("empresa-a"),
      body: JSON.stringify({ titulo: "Mapear as 17 ações", prazo: "2027-01-13" }) });
    const trilha = await (await fetch(`${base}/api/trilha`, { headers: cab("empresa-a") })).json();
    assert.equal(trilha.trilha.length, 1);
    assert.match(trilha.trilha[0].hash, /^[0-9a-f]{64}$/);
    const exp = await (await fetch(`${base}/api/exportar`, { headers: cab("empresa-a") })).json();
    assert.equal(exp.tarefas.length, 1);
    assert.equal((await fetch(`${base}/api/tenant`, { method: "DELETE", headers: cab("empresa-a", "operador") })).status, 403);
    assert.equal((await fetch(`${base}/api/tenant`, { method: "DELETE", headers: cab("empresa-a", "admin") })).status, 200);
  });
});

test("entrada hostil: JSON inválido, corpo grande e travessia de caminho", async () => {
  await comServidor(async (base) => {
    const ruim = await fetch(`${base}/api/tarefas`, { method: "POST", headers: cab("empresa-a"), body: "{quebrado" });
    assert.equal(ruim.status, 400);
    const grande = await fetch(`${base}/api/tarefas`, { method: "POST", headers: cab("empresa-a"),
      body: JSON.stringify({ titulo: "x".repeat(70000), prazo: "2027-01-13" }) });
    assert.equal(grande.status, 400);
    const travessia = await fetch(`${base}/..%2fpackage.json`);
    assert.equal(travessia.status, 404);
    const pagina = await fetch(`${base}/`);
    assert.equal(pagina.status, 200);
    assert.match(await pagina.text(), /Pauta ANPD/);
    assert.equal(pagina.headers.get("x-frame-options"), "DENY");
  });
});
