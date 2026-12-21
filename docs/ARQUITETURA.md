# Arquitetura

Domínio puro em `src/lib/pauta.js` (fonte, circuitos-semente, derivação,
alertas, prontidão, trilha, CSV), servidor Node sem dependência em
`src/server.mjs` e interface estática que importa o mesmo domínio. A
demonstração pública roda só a interface; o SaaS roda o servidor, que isola
cada tenant em memória do processo.

Decisões: sem dependência de runtime para custo zero e superfície pequena;
estado em memória declarado, com exportação como prova; persistência durável
e OIDC são pontos de implantação documentados, não escondidos. Troca futura
de armazenamento não muda o domínio nem a API.
