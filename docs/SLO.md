# SLO

Demonstração pública: disponibilidade do GitHub Pages. Servidor local: saúde
em `/api/saude` respondendo 200. Sem meta comercial prometida neste
repositório.

## Alerta de queima em múltiplas janelas (A196, ESP-10)

Alvo interno de operação, sem promessa comercial nova: demonstração
pública e `/api/saude` do servidor com orçamento de erro de 1% das
verificações em 30 dias. Taxa de queima é a taxa de erro observada
dividida pela admitida. Chamado imediato só para queima rápida:
acima de 14,4 na janela longa de 24 h com a curta de 2 h também
acima; tarefa priorizada para queima acima de 3 em 72 h confirmada
em 6 h; revisão de orçamento para queima acima de 1 em 30 dias
confirmada em 72 h. A janela curta é um doze avos da longa e as
duas precisam estar acima do limiar ao mesmo tempo, para falha já
recuperada não disparar e falha nova não esperar. Cada disparo
registra precisão, cobertura, tempo de detecção e tempo de rearme,
relidos na rotação de especialistas. Método: Google SRE Workbook,
capítulo 5, Alerting on SLOs.

## Quando chamar uma pessoa (ESP-20, 2026-12-31)

Chamado somente com a demonstracao ou a API fora do ar, ou prazo de
obrigacao exibido errado a ponto de induzir perda de prazo, com
acao imediata disponivel (republicar, corrigir a correspondencia,
reverter) e empresa acompanhando a pauta naquele periodo. Sonda
isolada vira tarefa priorizada: chamado por ruido faz o alerta de
prazo errado, o que de fato gera autuacao, perder forca.
