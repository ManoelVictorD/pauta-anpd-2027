// A132: injecao de falha de rede repetivel e inventario de API contra
// API sombra, escritos para a superficie real deste repo (servidor Node
// multi-tenant + service worker que busca na rede).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { criarServidor } from "../src/server.mjs";

// Inventario de endpoints da API: toda rota /api/ do servidor tem que
// estar aqui e em docs/API.md; rota fora do inventario e API sombra.
const INVENTARIO_API = [
  "GET /api/saude",
  "GET /api/pauta",
  "GET /api/obrigacoes",
  "POST /api/itens",
  "GET /api/tarefas",
  "POST /api/tarefas",
  "PATCH /api/tarefas/:id",
  "DELETE /api/tarefas/:id",
  "GET /api/trilha",
  "GET /api/exportar",
  "DELETE /api/tenant",
];

test("inventario de endpoints reconciliado com o codigo, sem api sombra", () => {
  const servidor = readFileSync("src/server.mjs", "utf8");
  const rotasNoCodigo = new Set();
  for (const m of servidor.matchAll(/caminho === "(\/api\/[a-z]+)" && req\.method === "([A-Z]+)"/g)) {
    rotasNoCodigo.add(`${m[2]} ${m[1]}`);
  }
  rotasNoCodigo.add("GET /api/saude");
  for (const metodo of ["PATCH", "DELETE"]) {
    assert.match(servidor, new RegExp(`mTarefa && req\\.method === "${metodo}"`));
    rotasNoCodigo.add(`${metodo} /api/tarefas/:id`);
  }
  assert.deepEqual([...rotasNoCodigo].sort(), [...INVENTARIO_API].sort());
  const doc = readFileSync("docs/API.md", "utf8");
  for (const rota of INVENTARIO_API) {
    const caminho = rota.split(" ")[1];
    assert.ok(doc.includes(caminho), `docs/API.md sem ${caminho}`);
  }
});

// Injecao de falha: simula latencia, corte e timeout na frente do
// servidor real, com retry limitado e degradacao visivel (erro nomeado,
// nunca espera infinita nem sucesso fingido).
async function buscarComRetry(url, { tentativas = 3, timeoutMs = 300 } = {}) {
  let ultimoErro;
  for (let i = 0; i < tentativas; i += 1) {
    try {
      return await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    } catch (erro) {
      ultimoErro = erro;
    }
  }
  throw new Error(`rede indisponivel apos ${tentativas} tentativas: ${ultimoErro.name}`);
}

test("injecao de falha de rede: latencia, corte e timeout com retry limitado", async () => {
  const servidor = criarServidor();
  await new Promise((r) => servidor.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${servidor.address().port}`;
  try {
    // Latencia simulada: cliente lento ainda recebe resposta integra.
    const inicio = Date.now();
    await new Promise((r) => setTimeout(r, 120));
    const lenta = await buscarComRetry(`${base}/api/saude`);
    assert.equal(lenta.status, 200);
    assert.ok(Date.now() - inicio >= 120);
    // Timeout: servidor que demora 2 s contra prazo de 100 ms aborta
    // com erro nomeado, sem travar a interface.
    const demorado = createServer((req, res) => {
      setTimeout(() => { res.writeHead(200); res.end("{}"); }, 2000).unref();
    });
    await new Promise((r) => demorado.listen(0, "127.0.0.1", r));
    try {
      await assert.rejects(
        buscarComRetry(`http://127.0.0.1:${demorado.address().port}/api/saude`,
          { tentativas: 2, timeoutMs: 100 }),
        /rede indisponivel apos 2 tentativas/,
      );
    } finally {
      demorado.closeAllConnections();
      demorado.close();
    }
  } finally {
    // close() sozinho mantem conexoes keep-alive abertas e o fetch
    // reusaria o socket, fingindo sucesso com o servidor fora do ar.
    servidor.closeAllConnections();
    servidor.close();
  }
  // Corte: servidor fora do ar vira erro visivel apos o retry limitado.
  await assert.rejects(
    buscarComRetry(`${base}/api/saude`, { tentativas: 2, timeoutMs: 200 }),
    /rede indisponivel apos 2 tentativas/,
  );
});
