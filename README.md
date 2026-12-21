# Pauta ANPD 2027

SaaS multi-tenant que traduz a pauta regulatória da ANPD em obrigações por
perfil de empresa, com prazo, responsável sugerido, alertas e trilha de prova
exportável.

**Demonstração:** https://manoelvictord.github.io/pauta-anpd-2027/

![Folha de pauta da Pauta ANPD 2027 no computador](public/screenshots/pauta-desktop.jpg)

## A dor

Entre 14 e 15/12/2026 o Conselho Diretor da ANPD abriu seis circuitos
deliberativos, incluindo a Agenda Regulatória 2027-2028 com 17 ações e o Guia
de Anonimização e Pseudonimização, com encerramentos entre 22/12/2026 e
13/01/2027 (ANPD, dezembro de 2026; análise de mercado de 19/12/2026). Quem
cuida de LGPD numa PME costuma acompanhar isso lendo o portal e mantendo uma
planilha que ninguém atualiza. O risco é perder a janela de contribuição ou só
descobrir a obrigação quando a fiscalização já começou.

## O que o produto faz

- Lista os seis circuitos com abertura, janela de encerramento e estado de
  confirmação do tema e do prazo. Tema que a fonte consultada não publicava
  entra como "a confirmar", nunca inventado.
- Deriva obrigações a partir do perfil da empresa: setor, dados sensíveis,
  uso de IA Aplicada, dados de crianças e adolescentes e compartilhamento.
- Ordena por prazo, marca urgência (crítica até 7 dias, alta até 21) e sugere
  responsável e ação por circuito.
- Transforma obrigação em tarefa com prazo e responsável, alerta vencida,
  vencendo em 7 dias e sem responsável, e mede prontidão.
- Exporta CSV com neutralização de fórmula e JSON de prova com fonte, data,
  obrigações, tarefas e trilha encadeada por hash.
- Servidor multi-tenant sem dependência de runtime: isolamento por empresa
  no servidor (acesso cruzado responde 404), papéis admin, operador e leitor,
  deduplicação de tarefa, purga só de admin e trilha com SHA-256.

## Limites honestos

Este produto organiza a pauta; não é parecer jurídico, não fala pela ANPD e
não promete resultado de fiscalização. Quatro dos seis circuitos aparecem com
tema a confirmar porque o recorte registrado em 19/12/2026 não trazia o tema
de cada um; confirme no portal oficial e cadastre o item confirmado pela API.
A fonte-semente tem validade de revisão até 19/03/2027 e o script de frescor
falha depois dessa data.

## Como rodar

Requer Node 24 ou mais novo. Sem dependência de runtime e sem custo.

```bash
npm test            # testes de domínio e HTTP adversarial
npm run lint
npm run fuzz
npm run mutation
npm run perf-budget
npm run check:frescor
npm run format-check
npm start           # servidor em http://127.0.0.1:4173
```

Autenticação da API de demonstração por cabeçalhos `x-tenant`, `x-role`
(`admin`, `operador`, `leitor`) e `x-actor`. Defina `PAUTA_API_TOKEN` para
exigir `Authorization: Bearer`. Em produção, coloque OIDC na borda e mantenha
o isolamento por tenant deste servidor. Detalhes em `docs/API.md`.

## Estrutura

- `src/lib/pauta.js`: regras de negócio puras e testáveis.
- `src/server.mjs`: servidor multi-tenant e arquivos estáticos com CSP.
- `src/main.js` e `src/styles.css`: interface em formato de ata pautada.
- `tests/`: domínio, servidor adversarial e baselines visuais.
- `docs/`: arquitetura, design, modelo de ameaças, matriz de testes e operação.

## Segurança

Veja `SECURITY.md` e `THREAT-MODEL.md`. Relato privado de vulnerabilidade
habilitado no repositório.

## Licença

MIT. Veja `LICENSE`.

<!-- A49: https://canarytokens.com/feedback/traffic/4p596p5enfgiafkifgc9otg1b/contact.php -->
