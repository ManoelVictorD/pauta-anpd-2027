# Operação da pauta-anpd-2027

SaaS multi-tenant que traduz a pauta regulatória da ANPD, os seis
circuitos deliberativos e a Agenda Regulatória 2027-2028, em obrigações
por perfil de empresa, com prazo, responsável sugerido e trilha de
prova exportável. O risco operacional é duplo: semente regulatória
vencida e vazamento entre tenants.

## Subida do servidor e da demonstração

Suba o servidor com `npm start`, com `PORT` opcional no ambiente. A
demonstração pública é estática e sai pelo workflow de Pages. Antes de
publicar semente nova, rode `npm run check:frescor`: fonte vencida pede
revisão da pauta no portal da ANPD, atualização da semente com fonte e
data e registro no CHANGELOG, nessa ordem.

## Saúde e sinais

`GET /api/saude` respondendo é o sinal do servidor; o sinal do produto
é o frescor da pauta dentro da validade e a suíte verde em
`npm run test`, que cobre pauta, servidor e isolamento entre tenants.
Circuito deliberativo com encerramento próximo e semente sem a decisão
publicada é sintoma de frescor, mesmo com a saúde verde.

## Diagnóstico: fonte vencida e isolamento

Fonte vencida se trata relendo o portal da ANPD e atualizando a
semente, nunca esticando a validade. Incidente de isolamento, tenant
enxergando dado de outro, é o caso grave: purgue o tenant afetado se
necessário, preserve a exportação de prova antes de qualquer reinício
e abra relato privado de segurança. O servidor de `src/server.mjs` não
guarda estado durável, então reiniciar limpa os tenants em memória e
apaga a prova se ela não foi exportada.

## Rollback

Demonstração estática volta republicando o commit anterior pelo
workflow de Pages. No servidor, exporte a prova primeiro, reverta o
commit e suba de novo com `npm start`. Depois do retorno, confira
`GET /api/saude`, abra a demonstração e repita o fluxo do tenant
afetado sem dado real, provando o isolamento no estado restaurado. Se o
retorno foi por fonte vencida, a semente só volta com a pauta
reconferida no portal da ANPD, com fonte e data novas. Causa e correção
entram no CHANGELOG antes de republicar.

## Escalação e postmortem

O mantenedor é o dono do repositório. Defeito comum vai para issue com
o passo a passo; fato regulatório pede a fonte citada na issue, com
data da publicação no portal. Falha de segurança e incidente de
isolamento seguem o relato privado do SECURITY.md, com a exportação de
prova preservada. Incidente relevante fechado ganha postmortem sem
culpa, com dono e prazo, contando o que o sistema permitiu.
