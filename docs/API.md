# API

Base local: `http://127.0.0.1:4173`. Cabeçalhos: `x-tenant` obrigatório
(kebab-case), `x-role` em `admin`, `operador` ou `leitor`, `x-actor` para a
trilha. Com `PAUTA_API_TOKEN` definido, exige `Authorization: Bearer`.

- `GET /api/saude`: saúde pública.
- `GET /api/pauta`: fonte e itens do tenant.
- `GET /api/obrigacoes?setor=saude&dadosSensiveis=1&usaIA=1&dadosCriancas=1&compartilhaDados=1`
  e `&formato=csv` para CSV.
- `POST /api/itens`: cadastra item confirmado com fonte (escrita).
- `GET /api/tarefas`, `POST /api/tarefas` (409 se duplicada aberta),
  `PATCH /api/tarefas/:id` (status e responsável), `DELETE /api/tarefas/:id`.
- `GET /api/trilha`: trilha encadeada por SHA-256 do tenant.
- `GET /api/exportar`: prova completa em JSON.
- `DELETE /api/tenant`: purga do tenant, só admin.

Erros em JSON com campo `erro`, sem pilha: 400 entrada inválida, 401 sem
autenticação, 403 papel sem permissão, 404 não encontrado ou de outro
tenant, 409 duplicada, 429 limite excedido.
