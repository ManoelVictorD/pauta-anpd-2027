import {
  CIRCUITOS_SEMENTE,
  FONTE,
  PERFIS,
  alertas,
  derivarObrigacoes,
  exportarCsv,
  formatarData,
  prontidao,
  registrarEvento,
  validarTarefa,
} from "./lib/pauta.js";

const $ = (id) => document.getElementById(id);
const hoje = new Date().toISOString().slice(0, 10);
let obrigacoes = [];
let tarefas = [];
let trilha = [];

function el(tag, texto, classe) {
  const node = document.createElement(tag);
  if (texto !== undefined) node.textContent = texto;
  if (classe) node.className = classe;
  return node;
}

function registrar(acao, detalhe) {
  trilha = registrarEvento(trilha, { em: new Date().toISOString(), ator: "demonstração", acao, detalhe });
  renderTrilha();
}

function renderLinhaTempo() {
  const lista = $("linha-tempo");
  lista.replaceChildren();
  const marcos = [
    ["14/12/2026", "Conselho Diretor abre circuitos deliberativos"],
    ["15/12/2026", "Novos circuitos, incluindo o Guia de Anonimização e Pseudonimização"],
    ["22/12/2026", "Primeiro encerramento possível da janela registrada"],
    ["13/01/2027", "Último encerramento da janela registrada"],
    ["2027-2028", "Agenda Regulatória com 17 ações em execução"],
  ];
  for (const [data, texto] of marcos) {
    const li = el("li");
    li.append(el("time", data), el("span", texto));
    lista.append(li);
  }
  $("fonte-texto").textContent =
    `${FONTE.orgao}. Recorte registrado em ${formatarData(FONTE.registradoEm)}, ` +
    `válido para revisão até ${formatarData(FONTE.validadeAte)}. ${FONTE.aviso} ` +
    "Quatro circuitos aparecem com tema a confirmar porque a fonte consultada não publicava o tema de cada um; o produto não inventa o que a fonte não diz.";
}

function perfilAtual() {
  return {
    setor: $("setor").value,
    dadosSensiveis: $("dadosSensiveis").checked,
    usaIA: $("usaIA").checked,
    dadosCriancas: $("dadosCriancas").checked,
    compartilhaDados: $("compartilhaDados").checked,
  };
}

function renderObrigacoes() {
  $("carregando-obrigacoes").hidden = true;
  const corpo = $("corpo-obrigacoes");
  corpo.replaceChildren();
  $("vazio-obrigacoes").hidden = obrigacoes.length > 0;
  for (const o of obrigacoes) {
    const tr = el("tr");
    const tituloCelula = el("td");
    tituloCelula.append(el("strong", o.titulo));
    if (!o.temaConfirmado) tituloCelula.append(el("span", " tema a confirmar", "selo"));
    const relevanciaCelula = el("td");
    relevanciaCelula.append(el("span", o.relevancia, `relevancia relevancia-${o.relevancia}`));
    const prazo = el("td", `${formatarData(o.prazo)} (${o.diasRestantes} dias)`);
    if (!o.prazoConfirmado) prazo.append(el("span", " a confirmar", "selo"));
    const acaoCelula = el("td");
    const botao = el("button", "Criar tarefa", "botao botao-pequeno");
    botao.type = "button";
    botao.addEventListener("click", () => criarTarefaDeObrigacao(o));
    acaoCelula.append(botao);
    tr.append(tituloCelula, relevanciaCelula, prazo, el("td", o.responsavelSugerido), el("td", o.acao), acaoCelula);
    corpo.append(tr);
  }
  const p = prontidao(tarefas, obrigacoes);
  $("resumo").replaceChildren(
    el("p", `${obrigacoes.length} obrigações derivadas, ${p.altas} de relevância alta, ${p.altasCobertas} já com tarefa. Prontidão das tarefas: ${p.concluidas} de ${p.total} concluídas (${p.percentual}%).`),
  );
}

function renderTarefas() {
  const lista = $("lista-tarefas");
  lista.replaceChildren();
  $("vazio-tarefas").hidden = tarefas.length > 0;
  for (const t of tarefas) {
    const li = el("li", undefined, `tarefa tarefa-${t.status}`);
    const texto = el("span", `${t.titulo} · prazo ${formatarData(t.prazo)} · ${t.responsavel ?? "sem responsável"} · ${t.status}`);
    const botao = el("button", t.status === "concluida" ? "Reabrir" : "Concluir", "botao botao-pequeno");
    botao.type = "button";
    botao.addEventListener("click", () => {
      t.status = t.status === "concluida" ? "aberta" : "concluida";
      registrar("tarefa.status", `${t.titulo} -> ${t.status}`);
      renderTarefas();
      renderObrigacoes();
    });
    li.append(texto, botao);
    lista.append(li);
  }
  const caixa = $("alertas");
  caixa.replaceChildren();
  for (const a of alertas(tarefas, hoje)) {
    const tarefa = tarefas.find((t) => t.id === a.tarefaId);
    caixa.append(el("p", `Alerta: ${tarefa?.titulo ?? a.tarefaId} (${a.tipo}, ${a.dias} dias).`, "alerta"));
  }
}

function renderTrilha() {
  const lista = $("lista-trilha");
  lista.replaceChildren();
  $("vazio-trilha").hidden = trilha.length > 0;
  for (const r of trilha) {
    lista.append(el("li", `#${r.seq} ${r.acao}: ${r.detalhe} [hash ${r.hash.slice(0, 12)}]`));
  }
}

function criarTarefaDeObrigacao(o) {
  const titulo = `Responder a pauta: ${o.titulo}`.slice(0, 180);
  if (tarefas.some((t) => t.itemId === o.itemId && t.status !== "concluida")) {
    $("estado-tarefa").textContent = "Já existe tarefa aberta para este circuito.";
    return;
  }
  tarefas.push({
    id: `demo-${tarefas.length + 1}-${o.itemId}`,
    titulo,
    prazo: o.prazo,
    responsavel: o.responsavelSugerido,
    itemId: o.itemId,
    relevancia: o.relevancia,
    status: "aberta",
  });
  registrar("tarefa.criada", titulo);
  renderTarefas();
  renderObrigacoes();
}

function baixar(nome, conteúdo, tipo) {
  const url = URL.createObjectURL(new Blob([conteúdo], { type: tipo }));
  const a = el("a");
  a.href = url;
  a.download = nome;
  a.click();
  URL.revokeObjectURL(url);
}

function iniciar() {
  const setor = $("setor");
  for (const p of PERFIS) {
    const opcao = el("option", p.rotulo);
    opcao.value = p.id;
    setor.append(opcao);
  }
  renderLinhaTempo();
  // Estado carregando visivel ate a primeira derivacao terminar, sem
  // deslocar o layout: o aviso ocupa a linha do resumo.
  $("carregando-obrigacoes").hidden = false;
  obrigacoes = derivarObrigacoes(perfilAtual(), CIRCUITOS_SEMENTE, hoje);
  renderObrigacoes();
  renderTarefas();
  renderTrilha();
  $("form-perfil").addEventListener("submit", (ev) => {
    ev.preventDefault();
    try {
      obrigacoes = derivarObrigacoes(perfilAtual(), CIRCUITOS_SEMENTE, hoje);
      $("estado-perfil").textContent = "Obrigações recalculadas para o perfil escolhido.";
      registrar("perfil.derivado", setor.value);
      renderObrigacoes();
    } catch {
      $("estado-perfil").textContent = "Perfil inválido. Confira os campos.";
    }
  });
  $("form-tarefa").addEventListener("submit", (ev) => {
    ev.preventDefault();
    try {
      const dados = validarTarefa({
        titulo: $("tarefa-titulo").value,
        prazo: $("tarefa-prazo").value,
        responsavel: $("tarefa-responsavel").value,
      });
      tarefas.push({ id: `demo-manual-${tarefas.length + 1}`, ...dados, status: "aberta" });
      $("estado-tarefa").textContent = "Tarefa adicionada.";
      registrar("tarefa.criada", dados.titulo);
      renderTarefas();
      renderObrigacoes();
      ev.target.reset();
      $("tarefa-prazo").value = "2027-01-13";
    } catch {
      $("estado-tarefa").textContent = "Tarefa inválida: título com pelo menos 4 letras e prazo válido.";
    }
  });
  $("exportar-csv").addEventListener("click", () => {
    baixar("pauta-anpd-2027-obrigacoes.csv", exportarCsv(obrigacoes), "text/csv");
    registrar("exportação.csv", `${obrigacoes.length} obrigações`);
  });
  $("exportar-json").addEventListener("click", () => {
    baixar(
      "pauta-anpd-2027-prova.json",
      JSON.stringify({ fonte: FONTE, obrigacoes, tarefas, trilha }, null, 2),
      "application/json",
    );
    registrar("exportação.json", "prova exportada");
  });
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    // Sem service worker a folha segue online; falha nao bloqueia.
    navigator.serviceWorker.register("public/sw.js").catch(() => {});
  }
}

iniciar();
