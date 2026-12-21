// Pauta ANPD 2027: regras de negocio puras, sem dependencia de rede ou DOM.
// Fonte dos fatos-semente: ANPD, dezembro de 2026 (seis circuitos
// deliberativos abertos em 14 e 15/12/2026; Agenda Regulatória 2027-2028
// com 17 ações; Guia de Anonimização e Pseudonimização; encerramentos
// entre 22/12/2026 e 13/01/2027), conforme analise de mercado de
// 19/12/2026. Tema não confirmado na fonte entra como "a confirmar",
// nunca inventado.

export const FONTE = Object.freeze({
  orgao: "ANPD (Autoridade Nacional de Proteção de Dados)",
  aberturaCircuitos: "2026-12-14",
  aberturaCircuitosFim: "2026-12-15",
  circuitosAbertos: 6,
  agenda: "Agenda Regulatória 2027-2028",
  acoesAgenda: 17,
  encerramentoMinimo: "2026-12-22",
  encerramentoMaximo: "2027-01-13",
  registradoEm: "2026-12-19",
  validadeAte: "2027-03-19",
  aviso:
    "Recorte registrado em 19/12/2026. Confira sempre o texto oficial da ANPD antes de decidir; este produto organiza a pauta, não substitui parecer jurídico nem a fonte oficial.",
});

export const PERFIS = Object.freeze([
  { id: "geral", rotulo: "Empresa em geral" },
  { id: "saude", rotulo: "Saúde" },
  { id: "financeiro", rotulo: "Financeiro e pagamentos" },
  { id: "educacao", rotulo: "Educação" },
  { id: "comercio", rotulo: "Comércio e varejo" },
  { id: "tecnologia", rotulo: "Tecnologia e plataformas" },
  { id: "setor-publico", rotulo: "Setor público" },
  { id: "terceiro-setor", rotulo: "Terceiro setor" },
]);

const TODOS = PERFIS.map((p) => p.id);

// Semente honesta: dois temas confirmados na fonte e quatro circuitos
// cujo tema precisa ser confirmado no portal oficial pelo usuario.
export const CIRCUITOS_SEMENTE = Object.freeze([
  {
    id: "agenda-2027-2028",
    titulo: "Agenda Regulatória 2027-2028 (17 ações)",
    tipo: "agenda",
    abertoEm: "2026-12-14",
    encerraEm: "2027-01-13",
    encerramentoConfirmado: false,
    temaConfirmado: true,
    perfis: TODOS,
    acaoSugerida:
      "Mapear quais das 17 ações tocam o seu perfil e registrar contribuição ou plano de adequação antes do encerramento do circuito.",
    responsavelSugerido: "DPO ou encarregado",
  },
  {
    id: "guia-anonimizacao",
    titulo: "Guia de Anonimização e Pseudonimização",
    tipo: "guia",
    abertoEm: "2026-12-15",
    encerraEm: "2027-01-13",
    encerramentoConfirmado: false,
    temaConfirmado: true,
    perfis: TODOS,
    acaoSugerida:
      "Revisar onde a empresa anonimiza ou pseudonimiza dados e registrar a técnica, o risco de reidentificação e a prova da avaliação.",
    responsavelSugerido: "DPO com apoio de engenharia de dados",
  },
  ...[3, 4, 5, 6].map((n) => ({
    id: `circuito-${n}-a-confirmar`,
    titulo: `Circuito deliberativo ${n} de 6 (tema a confirmar na fonte oficial)`,
    tipo: "circuito",
    abertoEm: n % 2 ? "2026-12-14" : "2026-12-15",
    encerraEm: "2027-01-13",
    encerramentoConfirmado: false,
    temaConfirmado: false,
    perfis: TODOS,
    acaoSugerida:
      "Confirmar tema, relatoria e data exata de encerramento no portal da ANPD e atualizar este registro com fonte e data.",
    responsavelSugerido: "Juridico ou DPO",
  })),
]);

const DATA_RE = /^\d{4}-\d{2}-\d{2}$/;

export function diasEntre(deISO, ateISO) {
  if (!DATA_RE.test(deISO) || !DATA_RE.test(ateISO)) {
    throw new TypeError("data_invalida");
  }
  const de = Date.parse(`${deISO}T00:00:00Z`);
  const ate = Date.parse(`${ateISO}T00:00:00Z`);
  if (Number.isNaN(de) || Number.isNaN(ate)) throw new TypeError("data_invalida");
  return Math.round((ate - de) / 86400000);
}

export function urgencia(encerraEm, hojeISO) {
  const dias = diasEntre(hojeISO, encerraEm);
  if (dias < 0) return { nivel: "encerrado", dias };
  if (dias <= 7) return { nivel: "critica", dias };
  if (dias <= 21) return { nivel: "alta", dias };
  return { nivel: "normal", dias };
}

export function validarPerfil(perfil) {
  if (!perfil || typeof perfil !== "object") throw new TypeError("perfil_invalido");
  if (!TODOS.includes(perfil.setor)) throw new TypeError("setor_invalido");
  for (const campo of ["dadosSensiveis", "usaIA", "dadosCriancas", "compartilhaDados"]) {
    if (typeof perfil[campo] !== "boolean") throw new TypeError(`perfil_${campo}`);
  }
  return perfil;
}

function relevancia(item, perfil) {
  let pontos = item.perfis.includes(perfil.setor) ? 2 : 0;
  if (item.id === "guia-anonimizacao") {
    if (perfil.dadosSensiveis) pontos += 2;
    if (perfil.compartilhaDados) pontos += 1;
    if (perfil.usaIA) pontos += 1;
  }
  if (item.tipo === "agenda") {
    if (perfil.dadosCriancas) pontos += 1;
    if (perfil.usaIA) pontos += 1;
    if (perfil.dadosSensiveis) pontos += 1;
  }
  if (!item.temaConfirmado) pontos = Math.min(pontos, 2);
  if (pontos >= 4) return "alta";
  if (pontos >= 2) return "media";
  return "baixa";
}

export function derivarObrigacoes(perfil, itens, hojeISO) {
  validarPerfil(perfil);
  if (!Array.isArray(itens)) throw new TypeError("itens_invalidos");
  return itens
    .map((item) => {
      const u = urgencia(item.encerraEm, hojeISO);
      return {
        itemId: item.id,
        titulo: item.titulo,
        relevancia: relevancia(item, perfil),
        prazo: item.encerraEm,
        prazoConfirmado: Boolean(item.encerramentoConfirmado),
        urgencia: u.nivel,
        diasRestantes: u.dias,
        responsavelSugerido: item.responsavelSugerido,
        acao: item.acaoSugerida,
        temaConfirmado: Boolean(item.temaConfirmado),
      };
    })
    .sort((a, b) => a.diasRestantes - b.diasRestantes || a.titulo.localeCompare(b.titulo));
}

export function validarItem(item) {
  if (!item || typeof item !== "object") throw new TypeError("item_invalido");
  const titulo = String(item.titulo ?? "").trim();
  if (titulo.length < 4 || titulo.length > 180) throw new TypeError("titulo_invalido");
  if (!DATA_RE.test(item.encerraEm ?? "")) throw new TypeError("prazo_invalido");
  diasEntre("2026-01-01", item.encerraEm);
  const perfis = Array.isArray(item.perfis) ? item.perfis.filter((p) => TODOS.includes(p)) : [];
  return {
    titulo,
    tipo: ["agenda", "guia", "circuito", "consulta", "outro"].includes(item.tipo)
      ? item.tipo
      : "outro",
    abertoEm: DATA_RE.test(item.abertoEm ?? "") ? item.abertoEm : null,
    encerraEm: item.encerraEm,
    encerramentoConfirmado: Boolean(item.encerramentoConfirmado),
    temaConfirmado: Boolean(item.temaConfirmado),
    perfis: perfis.length ? perfis : TODOS,
    acaoSugerida: String(item.acaoSugerida ?? "").trim().slice(0, 400) ||
      "Avaliar impacto no perfil da empresa e registrar a decisão.",
    responsavelSugerido: String(item.responsavelSugerido ?? "").trim().slice(0, 80) ||
      "DPO ou encarregado",
    fonte: String(item.fonte ?? "").trim().slice(0, 200) || null,
  };
}

export function validarTarefa(tarefa) {
  if (!tarefa || typeof tarefa !== "object") throw new TypeError("tarefa_invalida");
  const titulo = String(tarefa.titulo ?? "").trim();
  if (titulo.length < 4 || titulo.length > 180) throw new TypeError("titulo_invalido");
  if (!DATA_RE.test(tarefa.prazo ?? "")) throw new TypeError("prazo_invalido");
  diasEntre("2026-01-01", tarefa.prazo);
  return {
    titulo,
    prazo: tarefa.prazo,
    responsavel: String(tarefa.responsavel ?? "").trim().slice(0, 80) || null,
    itemId: String(tarefa.itemId ?? "").trim().slice(0, 80) || null,
    relevancia: ["alta", "media", "baixa"].includes(tarefa.relevancia)
      ? tarefa.relevancia
      : "media",
  };
}

export function alertas(tarefas, hojeISO) {
  const lista = [];
  for (const t of tarefas) {
    if (t.status === "concluida") continue;
    const u = urgencia(t.prazo, hojeISO);
    if (u.nivel === "encerrado") lista.push({ tarefaId: t.id, tipo: "vencida", dias: u.dias });
    else if (u.nivel === "critica") lista.push({ tarefaId: t.id, tipo: "vence-em-7-dias", dias: u.dias });
    if (!t.responsavel) lista.push({ tarefaId: t.id, tipo: "sem-responsavel", dias: u.dias });
  }
  return lista.sort((a, b) => a.dias - b.dias);
}

export function prontidao(tarefas, obrigacoes) {
  const total = tarefas.length;
  const concluidas = tarefas.filter((t) => t.status === "concluida").length;
  const altas = obrigacoes.filter((o) => o.relevancia === "alta").length;
  const cobertas = new Set(
    tarefas.filter((t) => t.itemId).map((t) => t.itemId),
  );
  const altasCobertas = obrigacoes.filter(
    (o) => o.relevancia === "alta" && cobertas.has(o.itemId),
  ).length;
  const percentual = total === 0 ? 0 : Math.round((concluidas / total) * 100);
  return { total, concluidas, percentual, altas, altasCobertas };
}

export function deduplicarTarefas(tarefas) {
  const vistos = new Set();
  return tarefas.filter((t) => {
    const chave = `${t.itemId ?? ""}|${t.titulo.trim().toLowerCase()}|${t.prazo}`;
    if (vistos.has(chave)) return false;
    vistos.add(chave);
    return true;
  });
}

// Hash de integridade para a trilha no navegador (cyrb53). No servidor a
// trilha usa SHA-256; aqui o objetivo e detectar alteracao local, nao
// assinatura criptografica.
export function hashTexto(texto) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < texto.length; i += 1) {
    const ch = texto.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
}

export function registrarEvento(trilha, evento) {
  const anterior = trilha.length ? trilha[trilha.length - 1].hash : "inicio";
  const registro = {
    seq: trilha.length + 1,
    em: evento.em,
    ator: String(evento.ator ?? "sistema").slice(0, 80),
    acao: String(evento.acao ?? "").slice(0, 120),
    detalhe: String(evento.detalhe ?? "").slice(0, 300),
    anterior,
  };
  registro.hash = hashTexto(JSON.stringify(registro));
  return [...trilha, registro];
}

export function verificarTrilha(trilha) {
  let anterior = "inicio";
  for (const registro of trilha) {
    if (registro.anterior !== anterior) return false;
    const { hash, ...resto } = registro;
    if (hashTexto(JSON.stringify(resto)) !== hash) return false;
    anterior = hash;
  }
  return true;
}

function celulaCsv(valor) {
  const texto = String(valor ?? "");
  const seguro = /^[=+\-@]/.test(texto) ? `'${texto}` : texto;
  return `"${seguro.replaceAll('"', '""')}"`;
}

export function exportarCsv(obrigacoes) {
  const cabecalho = ["item", "titulo", "relevancia", "prazo", "prazo_confirmado", "urgencia", "responsavel_sugerido", "acao"];
  const linhas = obrigacoes.map((o) =>
    [o.itemId, o.titulo, o.relevancia, o.prazo, o.prazoConfirmado ? "sim" : "nao", o.urgencia, o.responsavelSugerido, o.acao]
      .map(celulaCsv)
      .join(";"),
  );
  return [cabecalho.join(";"), ...linhas].join("\n") + "\n";
}

export function formatarData(iso) {
  if (!DATA_RE.test(iso ?? "")) return "data a confirmar";
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}
