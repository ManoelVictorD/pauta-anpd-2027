// Servidor SaaS multi-tenant sem dependencia de runtime (Node >= 24).
// Autenticacao de demonstração por cabecalhos x-tenant, x-role e x-actor;
// em producao troque por OIDC na borda e mantenha o isolamento daqui:
// todo registro vive dentro do tenant e acesso cruzado responde 404.
import { createServer } from "node:http";
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CIRCUITOS_SEMENTE,
  FONTE,
  alertas,
  derivarObrigacoes,
  exportarCsv,
  prontidao,
  validarItem,
  validarPerfil,
  validarTarefa,
} from "./lib/pauta.js";

const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const PAPEIS = ["admin", "operador", "leitor"];
const LIMITE_CORPO = 64 * 1024;

export function criarEstado() {
  return { tenants: new Map(), requisicoes: new Map() };
}

function tenantDe(estado, id) {
  if (!estado.tenants.has(id)) {
    estado.tenants.set(id, {
      id,
      itens: CIRCUITOS_SEMENTE.map((i) => ({ ...i })),
      tarefas: [],
      trilha: [],
    });
  }
  return estado.tenants.get(id);
}

function registrar(tenant, ator, acao, detalhe) {
  const anterior = tenant.trilha.length ? tenant.trilha[tenant.trilha.length - 1].hash : "inicio";
  const registro = {
    seq: tenant.trilha.length + 1,
    em: new Date().toISOString(),
    ator,
    acao,
    detalhe,
    anterior,
  };
  registro.hash = createHash("sha256").update(JSON.stringify(registro)).digest("hex");
  tenant.trilha.push(registro);
  return registro;
}

function responder(res, status, corpo, tipo = "application/json; charset=utf-8") {
  const dados = tipo.startsWith("application/json") ? JSON.stringify(corpo) : corpo;
  res.writeHead(status, {
    "content-type": tipo,
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
    "cache-control": "no-store",
  });
  res.end(dados);
}

function erro(res, status, codigo) {
  responder(res, status, { erro: codigo });
}

async function lerCorpo(req) {
  const partes = [];
  let total = 0;
  for await (const parte of req) {
    total += parte.length;
    if (total > LIMITE_CORPO) throw new TypeError("corpo_muito_grande");
    partes.push(parte);
  }
  if (!partes.length) return {};
  try {
    return JSON.parse(Buffer.concat(partes).toString("utf8"));
  } catch {
    throw new TypeError("json_invalido");
  }
}

function autenticar(req, estado) {
  const tenantId = String(req.headers["x-tenant"] ?? "").trim();
  const papel = String(req.headers["x-role"] ?? "leitor").trim();
  const ator = String(req.headers["x-actor"] ?? "anonimo").trim().slice(0, 80) || "anonimo";
  if (!/^[a-z0-9][a-z0-9-]{1,62}$/.test(tenantId)) return null;
  if (!PAPEIS.includes(papel)) return null;
  const tokenEsperado = process.env.PAUTA_API_TOKEN;
  if (tokenEsperado) {
    const recebido = String(req.headers.authorization ?? "").replace(/^Bearer\s+/i, "");
    const a = Buffer.from(recebido);
    const b = Buffer.from(tokenEsperado);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  }
  return { tenant: tenantDe(estado, tenantId), papel, ator };
}

function limiteExcedido(estado, chave) {
  const agora = Date.now();
  const janela = (estado.requisicoes.get(chave) ?? []).filter((t) => agora - t < 60000);
  janela.push(agora);
  estado.requisicoes.set(chave, janela);
  return janela.length > 240;
}

const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

async function servirEstatico(req, res, caminho) {
  const rel = caminho === "/" ? "index.html" : caminho.replace(/^\//, "");
  const alvo = normalize(join(RAIZ, rel));
  if (!alvo.startsWith(RAIZ) || rel.includes("..")) return erro(res, 404, "nao_encontrado");
  try {
    const dados = await readFile(alvo);
    res.writeHead(200, {
      "content-type": TIPOS[extname(alvo)] ?? "application/octet-stream",
      "x-content-type-options": "nosniff",
      "referrer-policy": "no-referrer",
      "content-security-policy":
        "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
      "x-frame-options": "DENY",
    });
    res.end(req.method === "HEAD" ? undefined : dados);
  } catch {
    erro(res, 404, "nao_encontrado");
  }
}

export function criarServidor(estado = criarEstado()) {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      const caminho = decodeURIComponent(url.pathname);
      if (!["GET", "HEAD", "POST", "PATCH", "DELETE"].includes(req.method)) {
        return erro(res, 405, "metodo_nao_permitido");
      }
      if (!caminho.startsWith("/api/")) {
        if (req.method !== "GET" && req.method !== "HEAD") return erro(res, 405, "metodo_nao_permitido");
        return servirEstatico(req, res, caminho);
      }
      if (caminho === "/api/saude") {
        return responder(res, 200, { ok: true, servico: "pauta-anpd-2027", fonte: FONTE.registradoEm });
      }
      const auth = autenticar(req, estado);
      if (!auth) return erro(res, 401, "nao_autenticado");
      if (limiteExcedido(estado, auth.tenant.id)) return erro(res, 429, "limite_excedido");
      const { tenant, papel, ator } = auth;
      const hoje = new Date().toISOString().slice(0, 10);
      const escrita = req.method !== "GET";
      if (escrita && papel === "leitor") return erro(res, 403, "papel_sem_escrita");

      if (caminho === "/api/pauta" && req.method === "GET") {
        return responder(res, 200, { fonte: FONTE, itens: tenant.itens });
      }
      if (caminho === "/api/obrigacoes" && req.method === "GET") {
        const perfil = validarPerfil({
          setor: url.searchParams.get("setor") ?? "geral",
          dadosSensiveis: url.searchParams.get("dadosSensiveis") === "1",
          usaIA: url.searchParams.get("usaIA") === "1",
          dadosCriancas: url.searchParams.get("dadosCriancas") === "1",
          compartilhaDados: url.searchParams.get("compartilhaDados") === "1",
        });
        const obrigacoes = derivarObrigacoes(perfil, tenant.itens, hoje);
        if (url.searchParams.get("formato") === "csv") {
          return responder(res, 200, exportarCsv(obrigacoes), "text/csv; charset=utf-8");
        }
        return responder(res, 200, {
          obrigacoes,
          prontidao: prontidao(tenant.tarefas, obrigacoes),
          alertas: alertas(tenant.tarefas, hoje),
        });
      }
      if (caminho === "/api/itens" && req.method === "POST") {
        const item = { id: randomUUID(), ...validarItem(await lerCorpo(req)) };
        tenant.itens.push(item);
        registrar(tenant, ator, "item.criado", item.titulo);
        return responder(res, 201, item);
      }
      if (caminho === "/api/tarefas" && req.method === "GET") {
        return responder(res, 200, { tarefas: tenant.tarefas, alertas: alertas(tenant.tarefas, hoje) });
      }
      if (caminho === "/api/tarefas" && req.method === "POST") {
        const dados = validarTarefa(await lerCorpo(req));
        const duplicada = tenant.tarefas.some(
          (t) => t.itemId === dados.itemId && t.titulo.toLowerCase() === dados.titulo.toLowerCase() && t.prazo === dados.prazo && t.status !== "concluida",
        );
        if (duplicada) return erro(res, 409, "tarefa_duplicada");
        const tarefa = { id: randomUUID(), ...dados, status: "aberta", criadaEm: new Date().toISOString() };
        tenant.tarefas.push(tarefa);
        registrar(tenant, ator, "tarefa.criada", tarefa.titulo);
        return responder(res, 201, tarefa);
      }
      const mTarefa = caminho.match(/^\/api\/tarefas\/([0-9a-f-]{36})$/);
      if (mTarefa && req.method === "PATCH") {
        const tarefa = tenant.tarefas.find((t) => t.id === mTarefa[1]);
        if (!tarefa) return erro(res, 404, "nao_encontrado");
        const corpo = await lerCorpo(req);
        if (corpo.status !== undefined) {
          if (!["aberta", "em-andamento", "concluida"].includes(corpo.status)) {
            return erro(res, 400, "status_invalido");
          }
          tarefa.status = corpo.status;
        }
        if (corpo.responsavel !== undefined) {
          tarefa.responsavel = String(corpo.responsavel).trim().slice(0, 80) || null;
        }
        registrar(tenant, ator, "tarefa.atualizada", `${tarefa.titulo} -> ${tarefa.status}`);
        return responder(res, 200, tarefa);
      }
      if (mTarefa && req.method === "DELETE") {
        const idx = tenant.tarefas.findIndex((t) => t.id === mTarefa[1]);
        if (idx < 0) return erro(res, 404, "nao_encontrado");
        const [removida] = tenant.tarefas.splice(idx, 1);
        registrar(tenant, ator, "tarefa.removida", removida.titulo);
        return responder(res, 200, { removida: removida.id });
      }
      if (caminho === "/api/trilha" && req.method === "GET") {
        return responder(res, 200, { trilha: tenant.trilha });
      }
      if (caminho === "/api/exportar" && req.method === "GET") {
        return responder(res, 200, {
          exportadoEm: new Date().toISOString(),
          fonte: FONTE,
          itens: tenant.itens,
          tarefas: tenant.tarefas,
          trilha: tenant.trilha,
        });
      }
      if (caminho === "/api/tenant" && req.method === "DELETE") {
        if (papel !== "admin") return erro(res, 403, "somente_admin");
        estado.tenants.delete(tenant.id);
        return responder(res, 200, { purgado: tenant.id });
      }
      return erro(res, 404, "nao_encontrado");
    } catch (e) {
      if (e instanceof TypeError) return erro(res, 400, e.message);
      return erro(res, 500, "erro_interno");
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const porta = Number(process.env.PORT ?? 4173);
  criarServidor().listen(porta, "127.0.0.1", () => {
    console.log(`pauta-anpd-2027 em http://127.0.0.1:${porta}`);
  });
}
