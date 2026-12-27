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

## ESP-01 Produto: práticas vigentes (passada de 27/12/2026)

Registro de produto sem número inventado: hipótese aparece como hipótese, sem amostra, usuário ou métrica afirmada. Medição é local quando existir, sem telemetria de terceiros.

### Feature toggles com ciclo de vida

Fonte: Hodgson e Fowler, Feature Toggles. Todo toggle admitido tem tipo, dono, prazo ou condição de remoção e teste nos dois estados; experimento só liga com hipótese e métrica de guarda registradas antes.

| Toggle | Tipo | Dono | Remoção | Teste nos dois estados |
|---|---|---|---|---|
| PAUTA_API_TOKEN exigindo token nas rotas da API | permissão | mantenedor | sem remoção, é trava de acesso do dono da instância revisada a cada rota nova | com token exigido e sem token configurado testados |
| validade da fonte-semente até 19/03/2027 com script de frescor reprovando depois | ops | mantenedor | sem remoção, é trava de frescor revisada a cada re-cura no portal da ANPD | fonte dentro da validade e fonte vencida testadas |

### Árvore de oportunidade e solução (OST)

North Star (definição registrada, sem telemetria afirmada): obrigações da pauta da ANPD derivadas do perfil da empresa e transformadas em tarefa com prazo e responsável antes do encerramento de cada circuito, com prova exportável. Definição registrada sem telemetria coletada hoje; medição local quando existir, como hipótese de instrumentação futura, sem inventar dado.

Oportunidades a partir da dor real:
- PME acompanha a pauta da ANPD lendo o portal e mantendo planilha que ninguém atualiza
- janela de contribuição fecha entre dezembro e janeiro sem ninguém perceber
- tema que a fonte não publicou vira obrigação inventada na planilha
- obrigação sem responsável só aparece quando a fiscalização começa

Soluções comparadas:

| Solução | Decisão | Motivo |
|---|---|---|
| seis circuitos com estado de confirmação e obrigações derivadas do perfil | adotada | prazo, urgência e responsável saem juntos, com a confirmar declarado |
| lista genérica de obrigações igual para toda empresa | descartada | setor, dado sensível e uso de IA mudam a obrigação de verdade |
| preencher tema não publicado com o tema provável | descartada | tema a confirmar nunca vira fato inventado |
| parecer jurídico automático sobre cada circuito | descartada | o produto organiza a pauta, não fala pela ANPD nem promete resultado |

Hipótese e teste de suposição com limiar antes de construir: obrigação com prazo, urgência e responsável sugerido faz a PME agir antes do encerramento do circuito. Teste: perfil fictício com dado sensível e uso de IA; limiar hipotético de nomear a tarefa mais urgente e o prazo a partir da tela. Sem amostra coletada.

### Kano (hipótese, sem amostra)

Classificação hipotética nas classes obrigatória, desempenho, atrativa, indiferente e reversa, sem questionário aplicado e sem coeficiente inventado. Regra de decisão: obrigatória incompleta reprova lançamento; indiferente e reversa só permanecem ou são recusadas com a justificativa registrada.

| Funcionalidade | Classe Kano | Justificativa |
|---|---|---|
| tema não publicado entra como a confirmar, nunca inventado | obrigatória | é a invariante declarada do produto |
| isolamento por empresa com acesso cruzado respondendo 404 | obrigatória | multi-tenant sem isolamento expõe a pauta de outra empresa |
| urgência por prazo com crítica até 7 dias e alta até 21 | desempenho | quanto mais clara a urgência, mais cedo a ação |
| tarefa com prazo, responsável e alerta de vencida ou sem responsável | desempenho | obrigação sem dono é o ponto cego que o produto fecha |
| JSON de prova com fonte, data e trilha encadeada por hash | atrativa | prova exportável sem a pessoa pedir |
| medida de prontidão por empresa | atrativa | resume o andamento num sinal curto |
| tema visual da folha de pauta | indiferente | não muda prazo nem obrigação; justificativa registrada |
| exportar a pauta em imagem | indiferente | CSV e JSON de prova resolvem; mantida só se custo baixo |
| afirmar tema de circuito que a fonte não publicou | reversa | inventa obrigação regulatória; recusada |
| prometer resultado de fiscalização | reversa | organizar a pauta não decide fiscalização; recusada |

### CD3: custo de atraso dividido pela duração

Custo de atraso por semana em ordem de grandeza declarada como estimativa de produto deste repo, unidade relativa própria, sem dado financeiro medido e sem padrão numérico reaproveitado de outro repo. Duração até resultado utilizável em semanas, também estimada. Fila ordenada da maior para a menor razão; dependência obrigatória e item de data fixa não são substituídos pela razão.

| Item candidato | Custo de atraso por semana (estimativa) | Duração até utilizável (semanas, estimativa) | CD3 |
|---|---:|---:|---:|
| alerta local de circuito encerrando em 7 dias por empresa | 9 | 1 | 9,00 |
| cadastro guiado do item confirmado quando o portal publicar o tema | 12 | 1,5 | 8,00 |
| visão de tarefas sem responsável agrupada por circuito | 7 | 1 | 7,00 |
| comparação da Agenda Regulatória 2027 e 2028 com a pauta anterior | 6 | 2 | 3,00 |
| modelo de contribuição para consulta pública a partir das tarefas | 5 | 2,5 | 2,00 |

### Pré-mortem

Premissa: daqui a um ano o produto fracassou de forma espetacular e pública. Causas plausíveis específicas, cada uma convertida em mitigação, sinal de alerta precoce ou decisão registrada, com dono:

- Causa: fonte-semente vence em março e continua sendo citada como atual. Resposta: mitigação: validade declarada e script de frescor reprovando até a re-cura; dono: mantenedor.
- Causa: circuito novo abre e a lista de seis fica velha em silêncio. Resposta: sinal precoce: data de revisão da fonte na tela; decisão: re-cura entra antes de qualquer feature; dono: mantenedor.
- Causa: empresa lê obrigação derivada como parecer jurídico. Resposta: mitigação: limite honesto declarado junto da obrigação; dono: mantenedor.
- Causa: acesso cruzado entre empresas vaza por rota nova. Resposta: sinal precoce: teste adversarial de isolamento por rota; decisão: rota nova nasce com o teste; dono: mantenedor.
- Causa: CSV exportado carrega fórmula executável na planilha. Resposta: mitigação: neutralização de fórmula na exportação testada; dono: mantenedor.

### Mapeamento de suposições

Cada crença classificada em desejabilidade, viabilidade ou factibilidade e posicionada por importância e evidência observável. O quadrante importante e sem evidência é testado primeiro pelo teste mais barato nomeado; opinião sem observação conta como ausência de evidência.

| Suposição | Tipo | Importância | Evidência | Teste mais barato do quadrante importante sem evidência | Decisão registrada |
|---|---|---|---|---|---|
| quem cuida de LGPD na PME quer obrigação com prazo e dono, não só a lista de circuitos | desejabilidade | alta | baixa | perfil fictício completo e observação do que é aberto primeiro | perseverar se tarefa e prazo forem usados; pivotar a ordem se só a lista importar |
| perfil por setor, dado sensível, IA e crianças cobre a derivação real | viabilidade | alta | média | perfis fictícios variados contra as obrigações derivadas | ampliar o perfil onde a obrigação sair errada no teste |
| re-cura da fonte no portal cabe em passada curta e repetível | factibilidade | média | média | executar a re-cura guiada e registrar o atrito | pivotar o guia se a re-cura travar |
| urgência declarada muda a ordem do trabalho da semana | desejabilidade | alta | baixa | mostrar a pauta com e sem urgência e observar a primeira tarefa escolhida | perseverar se a urgência mover a escolha; reescrever se não mover |
| trilha encadeada por hash basta como prova exportável | viabilidade | média | baixa | adulterar registro de exemplo e verificar a quebra | perseverar se a adulteração for detectada |
| papéis admin, operador e leitor bastam para a PME | factibilidade | média | baixa | executar o fluxo nos três papéis com caso fictício | nomear papel novo só se o fluxo travar |

### Mapa de impacto

Objetivo mensurável no centro, atores que podem ajudar ou bloquear, impacto como mudança de comportamento observável, entregável ligado a impacto nomeado e suposição testável, sem entrega órfã. Fonte: Gojko Adzic, Impact Mapping. Replanejamento registrado quando o impacto for atingido ou a entrega não mover o comportamento.

Objetivo: obrigações da pauta da ANPD derivadas do perfil da empresa e transformadas em tarefa com prazo e responsável antes do encerramento de cada circuito, com prova exportável.

| Ator | Impacto (comportamento observável) | Entregável | Suposição testável |
|---|---|---|---|
| responsável por LGPD na PME | transforma obrigação em tarefa com prazo antes do encerramento | tarefa derivada do perfil com urgência | o perfil fictício fecha a tarefa mais urgente sem ajuda |
| admin da empresa | atribui responsável e confere vencidas e sem responsável | alertas de tarefa vencida e sem dono | o alerta muda a atribuição no caso de exemplo |
| quem presta contas | exporta prova com fonte, data e trilha íntegra | JSON de prova encadeado por hash | a prova exportada verifica e a adulterada reprova |
| mantenedor | re-cura a fonte no portal antes do vencimento da validade | registro de frescor com data de revisão | o ciclo de re-cura é curto e repetível |

### Teste de porta falsa

Fonte: Testing Business Ideas, seção Fake Door. Protocolo registrado antes de qualquer exposição, sem resultado inventado: a porta ainda não foi exposta, nenhum clique, pedido ou amostra é afirmado aqui.

- Funcionalidade candidata: alerta por e-mail de circuito encerrando, ainda não construído.
- Ponto de entrada e aviso honesto: ponto de entrada honesto na tela da pauta dizendo que o alerta está em estudo, com pedido de aviso opcional e sem cobrar nada. O clique leva a aviso de que ainda não existe, sem cobrar por algo inexistente.
- Hipótese registrada antes: hipótese: quem acompanha a pauta quer ser avisado fora do painel antes do encerramento.
- Limiar de decisão definido antes da exposição: limiar definido antes da exposição: construir só se pelo menos 1 em cada 5 empresas expostas pedir aviso na janela registrada, hipótese declarada sem tráfego medido hoje.
- Registro do resultado: campo a preencher ao fim da janela com expostos, cliques e pedidos de aviso contados localmente, decisão de construir ou não construir e data da decisão; enquanto a janela não rodar, o resultado é declarado como não executado.
- Retirada do artefato: a porta é retirada ao fim da janela registrada, qualquer que seja o resultado, e só volta como funcionalidade construída se o limiar prévio for atingido; dono da retirada: mantenedor.
