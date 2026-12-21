# Matriz de testes

- Unidade de domínio: fonte e semente honesta, urgência nas fronteiras,
  relevância por perfil, teto de tema não confirmado, validações, alertas,
  prontidão, deduplicação, trilha adulterada, CSV com fórmula.
- HTTP adversarial: isolamento cruzado 404, leitor 403, duplicada 409, JSON
  inválido e corpo grande 400, travessia de caminho 404, CSP e frame.
- Fuzz determinístico: 2000 perfis com invariantes.
- Mutação dirigida: 4 mutantes de domínio com quebra em 100%.
- Cobertura: `npm run test:coverage` com o relatório do Node.
- Visual: capturas desktop, tablet e celular em `tests/visual-baselines/`,
  olhadas na verificação de nascimento; matriz de larguras no DESIGN.
- Frescor: fonte vence em 19/03/2027 e o script falha depois disso.
- Performance: orçamento gzip executável em `scripts/perf-budget.mjs`.
- Formato: sem travessão, sem espaço final, quebra final em todo arquivo.
