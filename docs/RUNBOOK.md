# Runbook

Subir: `npm start` com `PORT` opcional. Saúde: `GET /api/saude`. Fonte
vencida: rodar `npm run check:frescor`, revisar a pauta no portal da ANPD,
atualizar a semente com fonte e data e registrar no CHANGELOG. Incidente de
isolamento: purgar o tenant afetado se necessário, preservar a exportação de
prova e abrir relato privado de segurança.

## Rollback do servidor e da demonstração

A demonstração é estática: voltar é republicar o commit anterior pelo
workflow de Pages. O servidor de `src/server.mjs` não guarda estado
durável e reiniciar limpa os tenants em memória, por isso exporte a
prova antes de qualquer rollback operacional. Depois do retorno,
subir com `npm start`, conferir `GET /api/saude`, rodar `npm run test`
e registrar causa e correção no CHANGELOG. Se o retorno foi por fonte
vencida, a semente só volta com a pauta reconferida no portal da ANPD,
com fonte e data novas, nunca com a validade apenas esticada.

## Escalação e papéis

Quem mantém é o dono do repositório. Defeito comum vai para issue com
o passo a passo; fato regulatório pede a fonte citada na issue; falha
de segurança e incidente de isolamento seguem o relato privado do
SECURITY.md, com a exportação de prova preservada. Incidente relevante
fechado ganha postmortem sem culpa com dono e prazo.

## Verificação pós-retorno

Com o servidor de volta, conferir `GET /api/saude`, abrir a
demonstração e repetir o fluxo do tenant afetado sem dado real, para
provar o isolamento depois do retorno. Só republicar quando
`npm run check:frescor` estiver verde e o caso que motivou o retorno
passar em `npm run test`.
