# ADR 0001: domínio puro e servidor sem dependência

Decisão: regras em módulo puro compartilhado entre interface e servidor;
servidor Node sem dependência de runtime; estado em memória declarado com
exportação de prova. Motivo: custo zero, superfície pequena e teste direto
do isolamento multi-tenant. Consequência: persistência e OIDC são pontos de
implantação documentados.
