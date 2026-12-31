# Especialistas por disciplina da Pauta ANPD 2027

Verificação da passada ESP-01 a ESP-07 de 21/12/2026, amarrada à
árvore resultante desta passada e marcada pela tag v1.0.0 com
release e SBOM: cada disciplina
com veredito e evidencia na mesma linha, na cadeia referencia, decisao
e evidencia. N/A somente por superficie inexistente, com o motivo.

| Especialista | Disciplina | Veredito | Evidencia |
|---|---|---|---|
| ESP-01 | Produto e requisitos | PASSA | dor datada de dezembro de 2026, persona, JTBD, North Star, métrica de guarda e aceite em `docs/PRODUTO.md`, frescor reprovando vencimento em `scripts/check-frescor.mjs` |
| ESP-02 | Arquitetura de software | PASSA | nucleo puro `src/lib/pauta.js` compartilhado entre interface e servidor, decisao em `docs/ARQUITETURA.md` |
| ESP-03 | UX, UI e design system | PASSA | identidade de ata pautada com tokens em `src/styles.css`, estados carregando, vazio e erro testados no QA visual |
| ESP-04 | Front-end | PASSA | `src/main.js` sem monolito e sem innerHTML, CSP no HTML, console silencioso no gate visual |
| ESP-05 | Back-end e API | PASSA | contrato em `docs/API.md` reconciliado com o codigo, isolamento e papeis provados em `tests/servidor.test.js` |
| ESP-06 | Dados e BI | PASSA | dicionario em `docs/DICIONARIO-DE-DADOS.md`, trilha encadeada por hash e exportacao de prova por tenant |
| ESP-07 | Mobile e PWA | PASSA | manifest instalável com maskable distinto, shortcuts para âncoras reais e screenshots, service worker versionado, share_target N/A justificado em `docs/MOBILE.md`, matriz de larguras no QA visual |
| ESP-08 | Desktop | N/A | sem aplicativo desktop: superficie inexistente, produto web com servidor local |
| ESP-09 | IoT e embarcados | N/A | sem firmware nem hardware: superficie inexistente |
| ESP-10 | Cloud, DevOps e SRE | PASSA | workflows por SHA com actions.lock, Pages publicado, uptime horario, SLO em `docs/SLO.md` e rollback em `docs/ROLLBACK.md` |
| ESP-11 | Seguranca ofensiva | PASSA | HTTP adversarial na suite, canario A49 plantado sem acesso, `docs/TESTE-ADVERSARIO.md` |
| ESP-12 | Seguranca defensiva e AppSec | PASSA | CodeQL, Semgrep, Gitleaks, TruffleHog, Trivy, Socket e ZAP no CI, corrida de arquivo corrigida em `scripts/format-check.mjs` |
| ESP-13 | Privacidade, LGPD e governanca de IA Aplicada | PASSA | minimizacao por tenant, purga so admin, aviso de nao ser parecer juridico em `PRIVACY.md` |
| ESP-14 | QA e testes | PASSA | unidade, HTTP adversarial, fuzz, mutacao com break, injecao de falha de rede e QA visual executaveis |
| ESP-15 | Performance | PASSA | budget de bytes gzip medido e reprovando estouro em `scripts/perf-budget.mjs` |
| ESP-16 | Acessibilidade | PASSA | axe com 0 criticas ou serias na matriz de larguras, foco visivel e alvos de 44 px |
| ESP-17 | Codigo limpo e higiene | PASSA | lint, format-check, typecheck de contratos, coverage com threshold e mutacao agendada no CI |
| ESP-18 | Documentacao e DX | PASSA | README, THREAT-MODEL com catalogo A57 a A64, matriz de testes e limites honestos |
| ESP-19 | Release e supply chain | PASSA | release fechada por tag com SBOM SPDX e atestação em `.github/workflows/release.yml`, Dependabot com cooldown, dependency review e Socket |
| ESP-20 | Observabilidade e incidente | PASSA | trilha de auditoria por tenant, uptime com issue de alerta e plano em `docs/INCIDENT-RESPONSE.md` |
| ESP-21 | Dados, ML e IA Aplicada | N/A | sem modelo nem ML no produto: superficie inexistente, `docs/MODEL-CARD.md` registra o limite |

Nenhuma disciplina aplicavel ficou sem veredito nesta passada.

## ESP-20, runbook no detector endurecido (2026-12-23)

Veredito: aprovado após correção. O `docs/RUNBOOK.md` foi completado
na passada especialistas ESP-15 a ESP-21 de 2026-12-23 com os cinco
temas de operação, subida, saúde, diagnóstico, rollback e escalação,
com comandos e caminhos reais desta stack, preservando o conteúdo
válido anterior. Verificação local pela função `runbook_operacao_ok`
do detector endurecido antes do push, sem tema faltante.

## ESP-01 Produto: passada de 27/12/2026

Veredito ESP-01: PASSA nesta passada, amarrado ao HEAD base `d7a29ca9ef55` (`d7a29ca9ef557fc0dd585ecf684811d24f9300d7`) e ao commit filho direto desta passada, que contém este registro; o HEAD final publicado e o CI são conferidos no relatório do grupo G da passada de 27/12/2026 às 06:15. Aplicado em `docs/PRODUTO.md`, preservando tudo o que existia: feature toggles com ciclo de vida ou N/A nomeado justificado por superfície, árvore de oportunidade e solução com North Star sem telemetria afirmada, Kano com 10 itens, 2 em cada classe obrigatória, desempenho, atrativa, indiferente e reversa, CD3 com 5 candidatos ordenados com valores estimados próprios deste repo, pré-mortem com 5 causas com mitigação, sinal ou decisão e dono, mapeamento de suposições em desejabilidade, viabilidade e factibilidade com teste mais barato, mapa de impacto de Gojko Adzic com ator, impacto, entregável e suposição testável e teste de porta falsa com hipótese, limiar definido antes, registro do resultado e retirada do artefato. Nenhum número, usuário, métrica ou amostra inventado; hipótese registrada como hipótese. Vereditos existentes das demais disciplinas preservados sem alteração.

## Passada ESP-08 a ESP-14 de 2026-12-30 (13:30, frente A, práticas A196)

Base relida no remoto antes da edição: `3d2d25a1f125849bfa14aaaa5ca344498bc312e1`. ESP-10 PASSA em `docs/SLO.md` com alvo interno e queima em
janelas longa e curta da demonstração e de `/api/saude`. ESP-11
PASSA em `tests/metodo-http-a196.test.js`: método alternativo,
inventado e sobrescrita de método recusados sem executar escrita
nem vazar leitura, e leitor sem escrita. ESP-13 PASSA em
`PRIVACY.md` sobre itens, tarefas e trilha por tenant após a purga
e nas exportações. ESP-14 PASSA em `tests/pares-a196.test.js`,
pares de setor e sinais do perfil, incluído nos scripts de teste
do `package.json`. ESP-08 N/A: sem aplicativo desktop para macOS.
ESP-09 N/A: sem dispositivo. ESP-12 N/A: nenhuma vulnerabilidade
confirmada própria registrada até esta base.
Sem declaração de conformidade integral da frota.

## ESP-15 a ESP-21 (2026-12-31)

Prazo regulatorio perdido vira autuacao: a pauta da ANPD virando
tarefa com responsavel e trilha de prova e o que este SaaS entrega.
Matriz conferida nesta passada:

| Pratica | Veredito | Evidencia |
| --- | --- | --- |
| ESP-15 imagem responsiva | N/A | busca por img, picture, fundo raster e new Image sem imagem de conteudo; captura da folha vive no README |
| ESP-16 titulo por vista | PASSA | index.html intitula a pauta regulatoria virando tarefa com prazo; folha unica |
| ESP-17 excecao nao ignorada | PASSA | registro do service worker justificado no lugar; arquivo ilegivel do check-links idem |
| ESP-18 ambiente documentado | PASSA | .env.example novo com token da API sem valor real; .env ja protegido no .gitignore |
| ESP-19 revisao de dependencia | PASSA | dependency review so em pull_request, fail-on-severity high, action fixada por SHA |
| ESP-20 alerta acionavel | PASSA | criterio de chamado proprio em docs/SLO.md para a demonstracao e a API |
| ESP-21 esquema de dados de modelo | N/A | sem treino, inferencia ou biblioteca de modelo; obrigacao nasce de regra sobre a pauta publicada |

O token da API aparece no exemplo apenas pelo nome, porque exemplo
com valor vira credencial vazada esperando copia. As obrigacoes por
perfil de empresa saem de correspondencia escrita entre item da
pauta e dever correspondente, sem modelo aprendendo prazo por
conta propria.
