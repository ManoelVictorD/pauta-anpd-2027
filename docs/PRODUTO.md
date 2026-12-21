# Produto

Quem paga: DPO, jurídico e dono de PME que precisa transformar pauta
regulatória em tarefa com prazo. Dor: 17 ações na Agenda Regulatória
2027-2028 e seis circuitos abertos nas festas, sem mapa do que atinge cada
tipo de empresa. Diferenciação: radar da pauta inteira com obrigação derivada
por perfil e prova exportável, diferente de ferramenta de aferição de idade
ou de comunicação de incidente. Preço e canal não são promessa deste
repositório público.

## Persona

DPO, jurídico ou dono de PME que precisa transformar a pauta da ANPD
em tarefa com prazo, responsável e prova, sem acompanhar portal e
planilha na mão toda semana.

## Produto, persona e métricas (ESP-01)

Jobs-to-be-done (JTBD): Quando a ANPD abre circuitos deliberativos e
publica a Agenda Regulatória, quero ver quais obrigações nascem para
o meu perfil, com prazo e responsável sugerido, para não descobrir a
obrigação quando a fiscalização já começou.

Métrica North Star: Obrigações derivadas do perfil com prazo,
responsável e trilha de prova exportada, contadas por tenant sem dado
pessoal desnecessário.

Métrica de guarda: Nenhum tema sem fonte publicada vira prazo
inventado: entra como "a confirmar", e nenhum tenant enxerga dado de
outro tenant.

## Critérios de aceite

- Os seis circuitos e as 17 ações da agenda aparecem com estado de
  confirmação de tema e prazo, sem inventar o que a fonte não diz.
- O perfil deriva obrigações com prazo, responsável sugerido e
  alerta, e a prova exporta em CSV e JSON com trilha encadeada.
- Isolamento multi-tenant e papéis provados por teste HTTP
  adversarial no CI.
- Acessível por teclado, com foco visível e movimento reduzido.
